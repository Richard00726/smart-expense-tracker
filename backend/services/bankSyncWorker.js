const prisma = require('../prismaClient');
const { processStatement } = require('./statementParser');
const { createOAuth2Client, fetchLatestTmbStatements, fetchAllTmbStatements } = require('./gmailService');
const {
  isStatementAlreadyProcessed,
  markStatementProcessed,
  hasCompletedFullInboxSync,
  markFullInboxSyncCompleted,
  resetFullInboxSync
} = require('./processedStatementsTracker');
const { updateDailySummary, getBankOverview, ensurePrimaryBankAccount } = require('./bankOverviewStore');
const { enrichTransactionsWithAI, enrichExistingMissingDescriptions } = require('./aiCategorizer');

// Concurrency lock to prevent multiple rapid requests from running concurrently for the same user
const activeUserSyncs = new Set();

/**
 * Creates a unique signature for deduplication
 */
function getTxSignature(userId, t) {
  if (t.refNo) {
    return `ref_${userId}_${t.refNo}`;
  }
  const day = new Date(t.txnDate || t.date || Date.now()).toISOString().slice(0, 10);
  const amount = Number(t.amount).toFixed(2);
  const type = (t.type || 'debit').toLowerCase();
  const balance = t.balance != null ? Number(t.balance).toFixed(2) : 'nobal';
  const note = (t.narration || t.note || '').trim().replace(/\s+/g, ' ');
  return `sig_${userId}_${day}_${type}_${amount}_${balance}_${note}`;
}

/**
 * Synchronizes bank statements for a single user
 * @param {object} user - User record from database
 * @param {object} options - { fullSync: boolean, forceReprocess: boolean }
 */
async function syncUserBankStatements(user, options = {}) {
  if (!user?.googleRefreshToken || user?.googleTokenExpired) {
    return {
      success: false,
      code: 'GMAIL_TOKEN_EXPIRED',
      message: 'Google authorization expired or not connected. Please re-authorize Gmail to resume sync.'
    };
  }

  const bankAccounts = await ensurePrimaryBankAccount(user.id);
  const candidatePasswords = [];
  for (const acc of bankAccounts) {
    if (acc.statementPassword && !candidatePasswords.some(c => c.password === acc.statementPassword)) {
      candidatePasswords.push({ last4: acc.last4, password: acc.statementPassword });
    }
  }
  if (user?.statementPassword && !candidatePasswords.some(c => c.password === user.statementPassword)) {
    candidatePasswords.push({ last4: null, password: user.statementPassword });
  }

  if (candidatePasswords.length === 0) {
    return { success: false, code: 'PASSWORD_REQUIRED', message: 'Statement password is required.' };
  }

  // Prevent overlapping concurrent sync executions
  if (activeUserSyncs.has(user.id)) {
    return {
      success: true,
      message: 'Sync already running. Waiting for completion.',
      statementsProcessed: 0,
      addedCount: 0,
      skippedCount: 0
    };
  }

  activeUserSyncs.add(user.id);

  try {
    const clientId = user.googleClientId || process.env.GOOGLE_CLIENT_ID;
    const clientSecret = user.googleClientSecret || process.env.GOOGLE_CLIENT_SECRET;
    const oauth2Client = createOAuth2Client(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: user.googleRefreshToken });

    // Listen for rotated or refreshed tokens and automatically persist them to DB
    oauth2Client.on('tokens', async (tokens) => {
      try {
        if (tokens.refresh_token) {
          console.log(`[Auto-Sync] Received newly rotated Google OAuth refresh token for user ${user.email}. Persisting to DB...`);
          await prisma.user.update({
            where: { id: user.id },
            data: {
              googleRefreshToken: tokens.refresh_token,
              googleTokenExpired: false
            }
          });
          try {
            const { invalidateUserCache } = require('../middleware/authMiddleware');
            invalidateUserCache(user.id);
          } catch {}
        }
      } catch (tokenSaveErr) {
        console.warn(`[Auto-Sync] Failed to save updated refresh token for user ${user.email}:`, tokenSaveErr.message);
      }
    });

    // Determine sync mode:
    // Use DB signals (lastBankSyncAt, processedMessageIds, bankOverviewData) so Render restarts never re-trigger a 100-email full sweep!
    const dbProcessedIds = new Set(Array.isArray(user.processedMessageIds) ? user.processedMessageIds : []);
    const fullSyncAlreadyDone =
      hasCompletedFullInboxSync(user.id) ||
      Boolean(user.lastBankSyncAt) ||
      dbProcessedIds.size > 0 ||
      Boolean(user.bankOverviewData?.dailySummaries?.length > 0);
    const isFullSync = Boolean(options.fullSync || options.fetchAll || !fullSyncAlreadyDone);

    const isIdAlreadyProcessed = (idOrName) => {
      if (!idOrName) return false;
      return dbProcessedIds.has(idOrName) || isStatementAlreadyProcessed(user.id, idOrName);
    };
    const isAlreadyProcessedFilter = (idOrName) => !options.forceReprocess && isIdAlreadyProcessed(idOrName);
    let attachments;
    try {
      if (isFullSync) {
        console.log(`[Auto-Sync] User ${user.email}: Performing 100% AUTOMATIC full historical inbox ingestion...`);
        attachments = await fetchAllTmbStatements(oauth2Client, 100, isAlreadyProcessedFilter);
      } else {
        console.log(`[Auto-Sync] User ${user.email}: Full inbox already ingested. Tracing day-to-day statement triggers (recent 14 days)...`);
        attachments = await fetchLatestTmbStatements(oauth2Client, 14, isAlreadyProcessedFilter);
      }
    } catch (fetchErr) {
      const isExpired =
        fetchErr.message?.includes('invalid_grant') ||
        fetchErr.response?.data?.error === 'invalid_grant' ||
        fetchErr.response?.data?.error_description?.toLowerCase()?.includes('expired') ||
        fetchErr.response?.data?.error_description?.toLowerCase()?.includes('revoked') ||
        fetchErr.message?.includes('Token has been expired') ||
        fetchErr.message?.includes('invalid_request') ||
        fetchErr.code === 401 ||
        fetchErr.status === 401 ||
        fetchErr.response?.status === 401;

      if (isExpired) {
        console.warn(`[Auto-Sync] User ${user.email}: Google refresh token has expired (Google limits test app tokens to 7 days) or was revoked.`);
        await prisma.user.update({
          where: { id: user.id },
          data: {
            googleRefreshToken: null,
            googleTokenExpired: true
          }
        });
        try {
          const { invalidateUserCache } = require('../middleware/authMiddleware');
          invalidateUserCache(user.id);
        } catch {}
        return {
          success: false,
          code: 'GMAIL_TOKEN_EXPIRED',
          message: 'Google authorization expired (Google limits test app tokens to 7 days). Please click Re-authorize Gmail to resume auto-sync.'
        };
      }
      throw fetchErr;
    }

    const runMissingDescriptionBackfill = async () => {
      let enrichedExisting = 0;
      try {
        enrichedExisting = await enrichExistingMissingDescriptions(user.id, 25);
        if (enrichedExisting > 0) {
          const { invalidateSummaryCache } = require('../routes/transactionRoutes');
          if (typeof invalidateSummaryCache === 'function') invalidateSummaryCache(user.id);
        }
      } catch (e) {
        console.warn('[Auto-Sync] Backfill enrichment warning:', e.message);
      }
      return enrichedExisting;
    };

    if (!attachments || attachments.length === 0) {
      const enrichedExisting = await runMissingDescriptionBackfill();
      if (isFullSync) {
        markFullInboxSyncCompleted(user.id);
        console.log(`[Auto-Sync] User ${user.email}: Full historical inbox sweep finished. No pending statements found.`);
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { lastBankSyncAt: new Date() }
      });
      return {
        success: true,
        message: enrichedExisting > 0
          ? `Enriched ${enrichedExisting} transaction(s) with AI categories & descriptions.`
          : (isFullSync
            ? 'Checked Gmail: All historical statement emails up to date.'
            : 'Checked Gmail: No new statement emails found in the last 14 days.'),
        statementsProcessed: 0,
        addedCount: 0,
        skippedCount: 0,
        enrichedCount: enrichedExisting
      };
    }

    // Filter out attachments that were ALREADY processed (unless forceReprocess is true)
    const unreadAttachments = attachments.filter(att => {
      if (options.forceReprocess) return true;
      return !isIdAlreadyProcessed(att.messageId);
    });

    if (unreadAttachments.length === 0) {
      const enrichedExisting = await runMissingDescriptionBackfill();

      if (isFullSync) {
        markFullInboxSyncCompleted(user.id);
        console.log(`[Auto-Sync] User ${user.email}: Full historical inbox sweep complete! All historical statements already processed.`);
      }
      await prisma.user.update({
        where: { id: user.id },
        data: { lastBankSyncAt: new Date() }
      });
      console.log(`[Auto-Sync] User ${user.email}: All statements already processed. Ready for tomorrow's daily statement.`);
      return {
        success: true,
        message: enrichedExisting > 0
          ? `Enriched ${enrichedExisting} transaction(s) with AI categories & descriptions.`
          : 'All bank statements are up to date! Waiting for the next daily statement from your bank.',
        statementsProcessed: 0,
        addedCount: 0,
        skippedCount: 0,
        enrichedCount: enrichedExisting
      };
    }

    console.log(`[Auto-Sync] User ${user.email}: Found ${unreadAttachments.length} new statement(s) to process in chronological order.`);

    // Build existing signature set from database
    const existingTxns = await prisma.transaction.findMany({
      where: { userId: user.id }
    });
    const seenSignatures = new Set(existingTxns.map(t => getTxSignature(user.id, t)));

    let totalAdded = 0;
    let totalSkipped = 0;

    let passwordFailCount = 0;

    for (const att of unreadAttachments) {
      try {
        // Order passwords: try any account whose last4 appears in filename/subject first
        const hintText = `${att.filename || ''} ${att.subject || ''}`;
        const orderedPasswords = [
          ...candidatePasswords.filter(c => c.last4 && hintText.includes(c.last4)),
          ...candidatePasswords.filter(c => !c.last4 || !hintText.includes(c.last4))
        ];

        let result = null;
        let lastPwdErr = null;
        for (const cand of orderedPasswords) {
          try {
            result = await processStatement(att.buffer, cand.password);
            break;
          } catch (tryErr) {
            if (tryErr.message === 'INCORRECT_PASSWORD' || tryErr.code === 'INCORRECT_PASSWORD') {
              lastPwdErr = tryErr;
              continue;
            }
            throw tryErr;
          }
        }
        if (!result) {
          throw lastPwdErr || new Error('INCORRECT_PASSWORD');
        }

        // Enrich unknown merchants with AI category + description (cached in PostgreSQL)
        const regionHint = result.metadata?.customerDetails?.address || result.metadata?.branchDetails?.branchName || 'Tamil Nadu, India';
        await enrichTransactionsWithAI(result.transactions, { userId: user.id, regionHint });

        for (let txnIdx = 0; txnIdx < result.transactions.length; txnIdx++) {
          const item = result.transactions[txnIdx];
          const sig = getTxSignature(user.id, item);

          if (seenSignatures.has(sig)) {
            totalSkipped++;
            continue;
          }

          // Compute transaction timestamp:
          // Statement date gives the transaction day; Gmail email arrival time gives the base time,
          // plus txnIdx seconds so chronological order within the day is preserved
          const emailTime = (att.emailDateObj instanceof Date && !isNaN(att.emailDateObj))
            ? att.emailDateObj
            : (att.emailDate ? new Date(att.emailDate) : new Date());

          const dFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
          const [year, month, day] = dFormatter.format(item.txnDate || emailTime).split('-').map(Number);
          const tFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
          const [hour, minute, second] = tFormatter.format(emailTime).split(':').map(Number);
          const pad = n => String(n).padStart(2, '0');
          const baseDate = new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}+05:30`);
          const finalDate = new Date(baseDate.getTime() + txnIdx * 1000);

          await prisma.transaction.create({
            data: {
              userId: user.id,
              wallet: 'UPI',
              type: item.type,
              amount: item.amount,
              category: item.category || 'General',
              note: item.narration,
              aiDescription: item.aiDescription || null,
              counterparty: item.counterparty,
              counterpartyType: 'name',
              refNo: item.refNo,
              balance: item.balance,
              bank: item.bank || 'TMB Bank',
              accountNo: item.accountNo || result.metadata?.accountNo || null,
              entryMode: 'auto',
              txnDate: finalDate,
              date: finalDate
            }
          });

          seenSignatures.add(sig);
          totalAdded++;
        }

        // Store daily statement summary and bank metadata
        if (result.metadata) {
          await updateDailySummary(user.id, result.metadata, result.transactions);
        }

        // Automatically sync UPI Wallet balance to statement Closing Balance
        if (result.closingBalance !== null && !isNaN(result.closingBalance)) {
          await prisma.wallet.upsert({
            where: { userId_type: { userId: user.id, type: 'UPI' } },
            update: { balance: result.closingBalance },
            create: { userId: user.id, type: 'UPI', balance: result.closingBalance }
          });
          console.log(`[Auto-Sync] Updated UPI Wallet balance to Closing Balance: ₹${result.closingBalance}`);
        }

        // Successfully processed this statement - mark by unique messageId in both DB and disk cache
        if (att.messageId) {
          markStatementProcessed(user.id, att.messageId);
          if (!dbProcessedIds.has(att.messageId)) {
            dbProcessedIds.add(att.messageId);
            await prisma.user.update({
              where: { id: user.id },
              data: { processedMessageIds: { push: att.messageId } }
            }).catch(() => {});
          }
        }
        console.log(`[Auto-Sync] Statement ${att.filename || att.messageId} successfully processed and marked.`);
      } catch (pdfErr) {
        // Mark by messageId so this non-matching or corrupt attachment doesn't block future syncs
        if (att.messageId) {
          markStatementProcessed(user.id, att.messageId);
          if (!dbProcessedIds.has(att.messageId)) {
            dbProcessedIds.add(att.messageId);
            await prisma.user.update({
              where: { id: user.id },
              data: { processedMessageIds: { push: att.messageId } }
            }).catch(() => {});
          }
        }

        if (pdfErr.message === 'INCORRECT_PASSWORD') {
          console.warn(`[Auto-Sync] Warning: Statement ${att.filename || att.messageId} could not be unlocked with password. Skipping attachment.`);
          passwordFailCount++;
          continue;
        }
        console.error(`[Auto-Sync] Error parsing attachment for ${user.email}:`, pdfErr.message);
      }
    }

    // Ensure UPI Wallet balance is set to the true newest statement closing balance
    const overview = await getBankOverview(user.id);
    if (overview.latestClosingBalance !== null && !isNaN(overview.latestClosingBalance)) {
      await prisma.wallet.upsert({
        where: { userId_type: { userId: user.id, type: 'UPI' } },
        update: { balance: overview.latestClosingBalance },
        create: { userId: user.id, type: 'UPI', balance: overview.latestClosingBalance }
      });
      console.log(`[Auto-Sync] UPI Wallet balance synchronized to newest statement Closing Balance: ₹${overview.latestClosingBalance}`);
    }

    if (isFullSync) {
      markFullInboxSyncCompleted(user.id);
      console.log(`[Auto-Sync] User ${user.email}: Full inbox ingestion complete. From now on, day-to-day background triggers will monitor new statements.`);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastBankSyncAt: new Date() }
    });

    try {
      const { invalidateSummaryCache } = require('../routes/transactionRoutes');
      if (typeof invalidateSummaryCache === 'function') {
        invalidateSummaryCache(user.id);
      }
    } catch {}

    if (unreadAttachments.length > 0 && passwordFailCount === unreadAttachments.length && totalAdded === 0 && totalSkipped === 0) {
      return {
        success: false,
        code: 'INCORRECT_PASSWORD',
        message: 'Incorrect statement password. Please check your bank email to verify your password.'
      };
    }

    return {
      success: true,
      message: `Sync complete! Processed ${unreadAttachments.length} statement(s). Added ${totalAdded} new transactions (${totalSkipped} duplicates skipped).`,
      statementsProcessed: unreadAttachments.length,
      addedCount: totalAdded,
      skippedCount: totalSkipped
    };
  } finally {
    activeUserSyncs.delete(user.id);
  }
}

/**
 * Runs background sync for all users who have active bank sync configured
 */
async function syncAllActiveBankUsers() {
  try {
    let activeUsers;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        activeUsers = await prisma.user.findMany({
          where: {
            bankSyncActive: true,
            googleRefreshToken: { not: null },
            statementPassword: { not: null }
          }
        });
        break;
      } catch (e) {
        if (attempt === 3) throw e;
        console.warn(`[Auto-Sync] DB busy on active user check (attempt ${attempt}/3), retrying in 2s...`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }

    if (!activeUsers || activeUsers.length === 0) return;

    for (const user of activeUsers) {
      try {
        const res = await syncUserBankStatements(user);
        if (res.code === 'GMAIL_TOKEN_EXPIRED') {
          console.warn(`[Auto-Sync] User ${user.email}: Google refresh token has expired (Google limits test app tokens to 7 days). Prompting user to re-link Gmail.`);
        } else if (res.addedCount > 0) {
          console.log(`[Auto-Sync] User ${user.email}: Auto-imported ${res.addedCount} new statement transaction(s)!`);
        }
      } catch (userErr) {
        console.error(`[Auto-Sync] Error syncing statements for user ${user.email}:`, userErr.message);
      }
    }
  } catch (err) {
    console.error('[Auto-Sync] Periodic sync error:', err.message);
  }
}

/**
 * Starts the periodic background cron worker
 */
function startBankSyncScheduler(intervalMinutes = 30) {
  console.log(`[Auto-Sync] 24/7 Background Scheduler active (checking every ${intervalMinutes} min).`);
  // Initial check on server start after 3 seconds
  setTimeout(() => {
    console.log('[Auto-Sync] Initiating server startup auto-sync check...');
    syncAllActiveBankUsers();
  }, 3000);

  // Periodic interval
  setInterval(() => {
    syncAllActiveBankUsers();
  }, intervalMinutes * 60 * 1000);
}

module.exports = {
  syncUserBankStatements,
  syncAllActiveBankUsers,
  startBankSyncScheduler,
  getTxSignature
};
