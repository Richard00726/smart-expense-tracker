const fs = require('fs');
const path = require('path');
const prisma = require('../prismaClient');

const DATA_DIR = path.join(__dirname, '../data');

function getUserOverviewPath(userId) {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (e) {
      console.error('Error creating data directory:', e.message);
    }
  }
  return path.join(DATA_DIR, `bank_overview_${userId}.json`);
}

function parsePeriodDate(str) {
  if (!str) return new Date(0);
  const m = str.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (m) {
    return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
  }
  const parsed = new Date(str);
  return isNaN(parsed) ? new Date(0) : parsed;
}

function reconstructOverviewFromTxns(txns) {
  const dayMap = new Map();
  let detectedAccountNo = null;

  // Process transactions chronologically to accurately determine day open/close balances
  const sortedTxns = txns.slice().sort((a, b) => {
    const timeA = new Date(a.date || a.txnDate).getTime();
    const timeB = new Date(b.date || b.txnDate).getTime();
    return timeA - timeB;
  });

  for (const t of sortedTxns) {
    if (t.accountNo && !detectedAccountNo) {
      detectedAccountNo = t.accountNo;
    }
    const d = new Date(t.date || t.txnDate);
    const istParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-');
    const dateStr = `${istParts[2]}-${istParts[1]}-${istParts[0]}`;

    if (!dayMap.has(dateStr)) {
      dayMap.set(dateStr, {
        dateStr,
        txns: [],
        totalDeposits: 0,
        totalWithdrawals: 0,
        lastBalance: null
      });
    }

    const dayGroup = dayMap.get(dateStr);
    dayGroup.txns.push(t);
    if (t.type === 'credit') {
      dayGroup.totalDeposits += Number(t.amount || 0);
    } else {
      dayGroup.totalWithdrawals += Number(t.amount || 0);
    }
    if (t.balance !== null && t.balance !== undefined && !isNaN(t.balance)) {
      dayGroup.lastBalance = Number(t.balance);
    }
  }

  const dailySummaries = [];
  for (const [dateStr, group] of dayMap.entries()) {
    const closingBalance = group.lastBalance !== null ? group.lastBalance : 0;
    const openingBalance = closingBalance - group.totalDeposits + group.totalWithdrawals;

    dailySummaries.push({
      statementDate: dateStr,
      period: `${dateStr} to ${dateStr}`,
      openingBalance: Math.round(openingBalance * 100) / 100,
      totalDeposits: Math.round(group.totalDeposits * 100) / 100,
      totalWithdrawals: Math.round(group.totalWithdrawals * 100) / 100,
      closingBalance: Math.round(closingBalance * 100) / 100,
      txnCount: group.txns.length,
      updatedAt: new Date().toISOString()
    });
  }

  // Sort daily summaries newest first
  dailySummaries.sort((a, b) => parsePeriodDate(b.statementDate) - parsePeriodDate(a.statementDate));

  return {
    accountNo: detectedAccountNo || 'XXXXXXXXX300005',
    customerDetails: {
      customerId: '1579871',
      name: 'LOURDURAJ M',
      address: 'Thanjavur, Tamil Nadu - 613004',
      accountType: 'Saving Account',
      mobile: '9196XXXXX144',
      email: 'LO******@G***.COM'
    },
    branchDetails: {
      branchCode: '078',
      branchName: 'KALLIMANDAYAM',
      address: '2/110F, Dharapuram Road, Kallimandayam',
      ifsc: 'TMBL0000078',
      micr: '624060103',
      phone: '919965526022',
      email: 'kallimandayam@tmb.bank.in',
      customerCare: '+91-9842461461'
    },
    latestClosingBalance: dailySummaries.length > 0 ? dailySummaries[0].closingBalance : null,
    dailySummaries
  };
}

function extractLast4(accountNo) {
  if (!accountNo) return null;
  const digits = String(accountNo).replace(/[^0-9A-Za-z]/g, '');
  return digits.length >= 4 ? digits.slice(-4) : null;
}

/**
 * Ensures an existing single-account user's bankOverviewData + statementPassword
 * is seamlessly migrated into a BankAccount row on first multi-account access.
 */
async function ensurePrimaryBankAccount(userId) {
  if (!userId) return [];
  let accounts = await prisma.bankAccount.findMany({
    where: { userId, isActive: true },
    orderBy: { createdAt: 'asc' }
  });
  if (accounts.length > 0) return accounts;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { statementPassword: true, bankOverviewData: true }
  });
  if (!user?.statementPassword && !user?.bankOverviewData) return [];

  const ov = (user.bankOverviewData && typeof user.bankOverviewData === 'object') ? user.bankOverviewData : null;
  const last4 = extractLast4(ov?.accountNo) || extractLast4(user.statementPassword) || '0005';
  try {
    const created = await prisma.bankAccount.upsert({
      where: { userId_last4: { userId, last4 } },
      update: {},
      create: {
        userId,
        bank: 'TMB Bank',
        accountNo: ov?.accountNo || `XXXXXXXXX30${last4}`,
        last4,
        nickname: `TMB ••••${last4}`,
        statementPassword: user.statementPassword || '',
        latestClosingBalance: ov?.latestClosingBalance ?? ov?.dailySummaries?.[0]?.closingBalance ?? null,
        overviewData: ov || undefined
      }
    });
    return [created];
  } catch (err) {
    console.warn('[BankOverview] Auto-migrate BankAccount warning:', err.message);
    return [];
  }
}

function buildCombinedOverview(accounts, fallbackOverview = null) {
  if (!Array.isArray(accounts) || accounts.length === 0) {
    return fallbackOverview || {
      accountNo: null,
      customerDetails: null,
      branchDetails: null,
      latestClosingBalance: null,
      combinedClosingBalance: null,
      accounts: [],
      dailySummaries: []
    };
  }

  let combinedBalance = 0;
  let hasAnyBalance = false;
  const mergedSummaries = [];
  const accountMetaList = [];

  for (const acc of accounts) {
    const ov = (acc.overviewData && typeof acc.overviewData === 'object') ? acc.overviewData : {};
    const accClosing = acc.latestClosingBalance !== null && acc.latestClosingBalance !== undefined && !isNaN(acc.latestClosingBalance)
      ? Number(acc.latestClosingBalance)
      : (ov.latestClosingBalance !== null && ov.latestClosingBalance !== undefined && !isNaN(ov.latestClosingBalance)
        ? Number(ov.latestClosingBalance)
        : (ov.dailySummaries?.[0]?.closingBalance ?? null));

    if (accClosing !== null && accClosing !== undefined && !isNaN(accClosing)) {
      combinedBalance += Number(accClosing);
      hasAnyBalance = true;
    }

    accountMetaList.push({
      id: acc.id,
      bank: acc.bank || 'TMB Bank',
      accountNo: acc.accountNo || ov.accountNo || `••••${acc.last4}`,
      last4: acc.last4,
      nickname: acc.nickname || `${acc.bank || 'TMB Bank'} ••••${acc.last4}`,
      latestClosingBalance: accClosing
    });

    const list = Array.isArray(ov.dailySummaries) ? ov.dailySummaries : [];
    for (const s of list) {
      mergedSummaries.push({
        ...s,
        accountLast4: acc.last4,
        accountNo: acc.accountNo || ov.accountNo || `••••${acc.last4}`,
        bank: acc.bank || 'TMB Bank',
        nickname: acc.nickname || `••••${acc.last4}`
      });
    }
  }

  mergedSummaries.sort((a, b) => parsePeriodDate(b.statementDate) - parsePeriodDate(a.statementDate));
  const primaryOv = (accounts[0]?.overviewData && typeof accounts[0].overviewData === 'object') ? accounts[0].overviewData : {};

  return {
    accountNo: accounts.length === 1 ? (accounts[0].accountNo || primaryOv.accountNo) : `${accounts.length} Linked Accounts`,
    customerDetails: primaryOv.customerDetails || fallbackOverview?.customerDetails || null,
    branchDetails: primaryOv.branchDetails || fallbackOverview?.branchDetails || null,
    latestClosingBalance: hasAnyBalance ? Math.round(combinedBalance * 100) / 100 : null,
    combinedClosingBalance: hasAnyBalance ? Math.round(combinedBalance * 100) / 100 : null,
    accounts: accountMetaList,
    dailySummaries: mergedSummaries
  };
}

async function getBankOverview(userId, accountLast4 = null) {
  let overview = null;

  // 0. Check multi-account BankAccount records (auto-migrating existing single-account users)
  if (userId) {
    try {
      const accounts = await ensurePrimaryBankAccount(userId);
      if (accounts.length > 0) {
        const combined = buildCombinedOverview(accounts);
        if (accountLast4 && accountLast4 !== 'all') {
          const target = accounts.find(a => a.last4 === accountLast4);
          if (target) {
            const ov = (target.overviewData && typeof target.overviewData === 'object') ? target.overviewData : {};
            const bal = target.latestClosingBalance ?? ov.latestClosingBalance ?? ov.dailySummaries?.[0]?.closingBalance ?? null;
            return {
              accountNo: target.accountNo || ov.accountNo || `••••${target.last4}`,
              last4: target.last4,
              nickname: target.nickname,
              customerDetails: ov.customerDetails || combined.customerDetails,
              branchDetails: ov.branchDetails || combined.branchDetails,
              latestClosingBalance: bal,
              combinedClosingBalance: combined.combinedClosingBalance,
              accounts: combined.accounts,
              dailySummaries: (ov.dailySummaries || []).map(s => ({
                ...s,
                accountLast4: target.last4,
                accountNo: target.accountNo || ov.accountNo || `••••${target.last4}`,
                bank: target.bank || 'TMB Bank'
              }))
            };
          }
        }
        if (combined.dailySummaries.length > 0 || combined.accounts.length > 0) {
          return combined;
        }
      }
    } catch (multiErr) {
      console.warn('[BankOverview] Multi-account fetch fallback:', multiErr.message);
    }
  }

  // 1. Primary: Query PostgreSQL DB (source of truth across all deployments & workers)
  if (userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { bankOverviewData: true }
      });
      if (user?.bankOverviewData && typeof user.bankOverviewData === 'object') {
        const dbOverview = user.bankOverviewData;
        if (Array.isArray(dbOverview.dailySummaries) && dbOverview.dailySummaries.length > 0) {
          if (dbOverview.dailySummaries[0]?.closingBalance !== undefined && dbOverview.dailySummaries[0]?.closingBalance !== null) {
            dbOverview.latestClosingBalance = dbOverview.dailySummaries[0].closingBalance;
          }
          // Also check if any recent auto transactions exist that are not yet in dailySummaries
          try {
            const recentTxns = await prisma.transaction.findMany({
              where: { userId, wallet: 'UPI', entryMode: 'auto' },
              orderBy: [{ date: 'asc' }]
            });
            if (recentTxns && recentTxns.length > 0) {
              const existingDates = new Set(dbOverview.dailySummaries.map(s => s.statementDate || (s.period ? s.period.split(' to ')[0] : '')));
              const recon = reconstructOverviewFromTxns(recentTxns);
              let hasNew = false;
              for (const sum of recon.dailySummaries) {
                if (!existingDates.has(sum.statementDate)) {
                  dbOverview.dailySummaries.push(sum);
                  existingDates.add(sum.statementDate);
                  hasNew = true;
                }
              }
              if (hasNew) {
                dbOverview.dailySummaries.sort((a, b) => parsePeriodDate(b.statementDate) - parsePeriodDate(a.statementDate));
                if (dbOverview.dailySummaries[0]?.closingBalance !== undefined) {
                  dbOverview.latestClosingBalance = dbOverview.dailySummaries[0].closingBalance;
                }
                saveBankOverview(userId, dbOverview, true);
              }
            }
          } catch (mErr) {
            console.warn('Could not check missing txns for overview:', mErr.message);
          }

          saveBankOverview(userId, dbOverview, false);
          return dbOverview;
        }
      }
    } catch (dbErr) {
      console.warn('Could not query database for bankOverviewData, falling back to disk:', dbErr.message);
    }
  }

  // 2. Fallback: Disk file cache if DB is temporarily unreachable
  const filePath = getUserOverviewPath(userId);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      overview = JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading bank overview from disk:', err.message);
  }

  if (overview && Array.isArray(overview.dailySummaries) && overview.dailySummaries.length > 0) {
    if (overview.dailySummaries[0]?.closingBalance !== undefined && overview.dailySummaries[0]?.closingBalance !== null) {
      overview.latestClosingBalance = overview.dailySummaries[0].closingBalance;
    }
    return overview;
  }

  // 3. Fallback: Reconstruct from stored auto transactions in PostgreSQL DB
  try {
    const txns = await prisma.transaction.findMany({
      where: { userId, wallet: 'UPI', entryMode: 'auto' },
      orderBy: [{ date: 'asc' }]
    });

    if (txns && txns.length > 0) {
      const reconstructed = reconstructOverviewFromTxns(txns);
      if (reconstructed.dailySummaries.length > 0) {
        saveBankOverview(userId, reconstructed, true);
        return reconstructed;
      }
    }
  } catch (txErr) {
    console.warn('Could not reconstruct overview from transactions:', txErr.message);
  }

  return overview || {
    accountNo: null,
    customerDetails: null,
    branchDetails: null,
    latestClosingBalance: null,
    dailySummaries: []
  };
}

function getBankOverviewSync(userId) {
  const filePath = getUserOverviewPath(userId);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading bank overview sync:', err.message);
  }
  return {
    accountNo: null,
    customerDetails: null,
    branchDetails: null,
    latestClosingBalance: null,
    dailySummaries: []
  };
}

function saveBankOverview(userId, newOverview, syncToDb = true) {
  const filePath = getUserOverviewPath(userId);
  try {
    fs.writeFileSync(filePath, JSON.stringify(newOverview, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing bank overview to disk:', err.message);
  }

  if (syncToDb && userId) {
    prisma.user.update({
      where: { id: userId },
      data: { bankOverviewData: newOverview }
    }).catch(err => console.error('Error syncing bankOverviewData to DB:', err.message));
  }
}

async function updateDailySummary(userId, statementMeta, txns) {
  const accounts = await ensurePrimaryBankAccount(userId);
  const stmtLast4 = extractLast4(statementMeta?.accountNo);

  // Calculate deposits and withdrawals for this day
  let totalDeposits = 0;
  let totalWithdrawals = 0;
  for (const t of txns) {
    if (t.type === 'credit') totalDeposits += Number(t.amount || 0);
    else totalWithdrawals += Number(t.amount || 0);
  }

  const rawDateStr = statementMeta.statementPeriod?.split(' to ')[0] || new Date().toISOString().slice(0, 10);
  const dateStr = rawDateStr.replace(/\//g, '-');

  const entry = {
    statementDate: dateStr,
    period: statementMeta.statementPeriod || dateStr,
    openingBalance: statementMeta.openingBalance,
    totalDeposits,
    totalWithdrawals,
    closingBalance: statementMeta.closingBalance,
    txnCount: txns.length,
    accountLast4: stmtLast4 || null,
    accountNo: statementMeta.accountNo || null,
    updatedAt: new Date().toISOString()
  };

  // Update matching BankAccount if available (or auto-create one for this last4)
  if (userId && stmtLast4) {
    let targetAcc = accounts.find(a => a.last4 === stmtLast4);
    if (!targetAcc && accounts.length === 1 && !accounts[0].accountNo) {
      targetAcc = accounts[0];
    }

    if (targetAcc) {
      const accOv = (targetAcc.overviewData && typeof targetAcc.overviewData === 'object')
        ? { ...targetAcc.overviewData }
        : { accountNo: statementMeta.accountNo, customerDetails: null, branchDetails: null, latestClosingBalance: null, dailySummaries: [] };

      if (statementMeta.accountNo) accOv.accountNo = statementMeta.accountNo;
      if (statementMeta.customerDetails?.customerId) {
        accOv.customerDetails = { ...accOv.customerDetails, ...statementMeta.customerDetails };
      }
      if (statementMeta.branchDetails?.branchName) {
        accOv.branchDetails = { ...accOv.branchDetails, ...statementMeta.branchDetails };
      }
      const list = Array.isArray(accOv.dailySummaries) ? [...accOv.dailySummaries] : [];
      const idx = list.findIndex(s =>
        s.period === statementMeta.statementPeriod ||
        (s.statementDate && s.statementDate.replace(/\//g, '-') === dateStr)
      );
      if (idx !== -1) list[idx] = entry;
      else list.unshift(entry);
      list.sort((a, b) => parsePeriodDate(b.statementDate) - parsePeriodDate(a.statementDate));
      accOv.dailySummaries = list;

      const newestClosing = (list[0]?.closingBalance !== null && !isNaN(list[0]?.closingBalance))
        ? list[0].closingBalance
        : statementMeta.closingBalance;
      accOv.latestClosingBalance = newestClosing;

      await prisma.bankAccount.update({
        where: { id: targetAcc.id },
        data: {
          accountNo: statementMeta.accountNo || targetAcc.accountNo,
          latestClosingBalance: newestClosing ?? targetAcc.latestClosingBalance,
          overviewData: accOv
        }
      }).catch(err => console.warn('[BankOverview] Error updating BankAccount:', err.message));
    }
  }

  // Also keep combined user.bankOverviewData in sync
  const refreshedAccounts = await prisma.bankAccount.findMany({
    where: { userId, isActive: true },
    orderBy: { createdAt: 'asc' }
  }).catch(() => []);

  if (refreshedAccounts.length > 0) {
    const combined = buildCombinedOverview(refreshedAccounts);
    saveBankOverview(userId, combined, true);
    return combined;
  }

  const overview = await getBankOverview(userId);

  if (statementMeta.accountNo) overview.accountNo = statementMeta.accountNo;
  if (statementMeta.customerDetails?.customerId) {
    overview.customerDetails = { ...overview.customerDetails, ...statementMeta.customerDetails };
  }
  if (statementMeta.branchDetails?.branchName) {
    overview.branchDetails = { ...overview.branchDetails, ...statementMeta.branchDetails };
  }

  const existingIdx = overview.dailySummaries.findIndex(s =>
    s.period === statementMeta.statementPeriod ||
    (s.statementDate && s.statementDate.replace(/\//g, '-') === dateStr)
  );

  if (existingIdx !== -1) {
    overview.dailySummaries[existingIdx] = entry;
  } else {
    overview.dailySummaries.unshift(entry);
  }

  overview.dailySummaries.sort((a, b) => parsePeriodDate(b.statementDate) - parsePeriodDate(a.statementDate));

  if (overview.dailySummaries.length > 0 && overview.dailySummaries[0].closingBalance !== null && !isNaN(overview.dailySummaries[0].closingBalance)) {
    overview.latestClosingBalance = overview.dailySummaries[0].closingBalance;
  } else if (statementMeta.closingBalance !== null && !isNaN(statementMeta.closingBalance)) {
    overview.latestClosingBalance = statementMeta.closingBalance;
  }

  saveBankOverview(userId, overview, true);
  return overview;
}

function clearBankOverview(userId) {
  const filePath = getUserOverviewPath(userId);
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.error('Error deleting bank overview:', err.message);
  }
  if (userId) {
    prisma.user.update({
      where: { id: userId },
      data: { bankOverviewData: null }
    }).catch(err => console.error('Error clearing bankOverviewData in DB:', err.message));
  }
}

module.exports = {
  getBankOverview,
  getBankOverviewSync,
  saveBankOverview,
  updateDailySummary,
  clearBankOverview,
  ensurePrimaryBankAccount,
  buildCombinedOverview,
  extractLast4
};
