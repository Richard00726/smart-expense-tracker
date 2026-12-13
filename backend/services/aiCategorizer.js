/**
 * AI Merchant Categorizer & Description Service
 * Uses Google Gemini (gemini-2.5-flash) with Search Grounding + PostgreSQL MerchantCache.
 * Falls back safely to rule-based categories if GEMINI_API_KEY is unset or quota is reached.
 */

const prisma = require('../prismaClient');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_MODEL_FALLBACKS = [...new Set([GEMINI_MODEL, 'gemini-3.5-flash', 'gemini-2.5-flash-lite'])];
const getGeminiEndpoint = (model = GEMINI_MODEL) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

let lastAiDiagnostic = { status: 'idle', message: null, timestamp: null };

const VALID_CATEGORIES = [
  'Food & Groceries',
  'Shopping and orders',
  'Healthcare',
  'Bills & Recharge',
  'Travel',
  'Loan & EMI',
  'Rent & Housing',
  'Investments & SIP',
  'Jewellery',
  'Education & Learning',
  'Personal Care & Fitness',
  'Gifts & Donations',
  'Entertainment',
  'ATM',
  'Credit Card Bill',
  'Bank Transfer',
  'Salary',
  'Interest & Investments',
  'Refund & Cashback',
  'Reimbursement',
  'Rental / Business Income',
  'Personal Payments',
  'General UPI',
  'Daily Expense',
  'Other Income'
];

const GENERIC_CATEGORIES = new Set([
  'General UPI',
  'Daily Expense',
  'UPI Transfer',
  'UPI Received',
  'Other Income',
  'General',
  'Uncategorized'
]);

/**
 * Normalizes a counterparty or narration into a stable cache key
 */
function normalizeMerchantKey(rawText, txType = '') {
  if (!rawText) return '';
  let text = String(rawText).trim();

  // Extract merchant segment from UPI/123456/MERCHANT/BANK/REMARK
  if (/^UPI[/-]/i.test(text)) {
    const parts = text.split(/[/\\-]/).map(p => p.trim()).filter(Boolean);
    for (let i = 1; i < parts.length; i++) {
      const p = parts[i].toUpperCase();
      if (
        p &&
        !/^\d+$/.test(p) &&
        p.length > 2 &&
        !['UPI', 'CR', 'DR', 'YESB', 'HDFC', 'ICIC', 'SBIN', 'PYTM', 'OKAXIS', 'OKICICI', 'OKSBI', 'UTIB', 'IDIB', 'TMBL', 'IPOS', 'PAY', 'SENDING MONEY', 'SENDING MONE', 'PAYMENT'].includes(p)
      ) {
        text = parts[i];
        break;
      }
    }
  }

  const base = text
    .toUpperCase()
    .replace(/\b\d{6,}\b/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);

  if (!base) return '';
  const suffix = txType ? `_${String(txType).toUpperCase()}` : '';
  return `${base}${suffix}`.slice(0, 60);
}

/**
 * Free OpenStreetMap Nominatim lookup across Tamil Nadu / India for business/shop names
 */
async function lookupPlaceOnline(payeeName) {
  if (!payeeName || payeeName.length < 4) return null;
  // Skip obvious non-local-shop items
  if (/^(self transfer|atm cash|indian railways|airtel|jio|vi |credit card|loan coll)/i.test(payeeName)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const q = encodeURIComponent(`${payeeName}, Tamil Nadu, India`);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=2&addressdetails=1`,
      {
        headers: { 'User-Agent': 'SmartExpenseTracker/1.0' },
        signal: controller.signal
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const top = rows[0];
    const addr = top.address || {};
    const city = addr.city || addr.town || addr.village || addr.state_district || '';
    const kind = top.type || top.class || '';
    const display = (top.display_name || '').split(',').slice(0, 3).join(',').trim();
    return {
      foundName: top.name || payeeName,
      categoryHint: kind,
      city,
      summary: `${display}${kind ? ` (${kind})` : ''}`
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Calls Gemini API with optional Google Search Grounding
 */
async function callGeminiBatch(apiKey, items, regionHint, useGrounding = true) {
  const prompt = [
    `You are a financial transaction analyst for an Indian bank & UPI expense tracker.`,
    `For each transaction, write a genuinely helpful, human-readable reason & context for why the user paid or received this money.`,
    `Return a JSON array with one object per input item:`,
    `- index: exact input index`,
    `- cleanName: proper readable shop/person/service name`,
    `- category: MUST be strictly one of: ${VALID_CATEGORIES.join(', ')}`,
    `- description: concise, meaningful 1-line explanation (max 80 chars) of WHAT this transaction is and WHY it happened.`,
    `- isIndividual: true if the payee is a personal name (not a shop/company), else false`,
    `Strict Rules for "description":`,
    `1. NEVER include any rupee/currency amount (no "₹", "Rs", or numbers like "10,000" or "24.25") and NEVER include Ref/UTR numbers — those already have their own columns.`,
    `2. NEVER repeat the payee title word-for-word, and vary phrasing naturally when multiple similar transactions appear (e.g., "Cash withdrawn at ATM for offline spending" vs "Additional ATM withdrawal for cash-in-hand").`,
    `3. ALWAYS match "type" (credit vs debit) and explain the real-world purpose cleanly:`,
    `   - For CREDIT (incoming): e.g. Self Transfer -> "Funds received from your own linked account" or "Top-up deposited from personal bank"; Refund -> "Refund or cashback credited". NEVER say "transfer to" on a credit!`,
    `   - For DEBIT (outgoing): e.g. Indian Railways (small ₹24.25) -> "UTS / local suburban train QR ticket commute"; Airtel -> "Prepaid mobile plan & data recharge"; Gandhi Rice Shop -> "Household rice & daily grocery purchase"; Sri Ganapathy Travels -> "Bus or cab travel ticket fare".`,
    `4. LOCATION RULE: If the transaction narration/payee line itself contains a city, town, or area name (e.g., "Chennai", "T Nagar", "Tambaram", "Thanjavur", "Madurai", "Coimbatore", "Trichy", "Salem") OR if "placeLookup" provides a verified city/area, you MUST mention that location in the description (e.g., "Retail shopping at Saravana Stores, T Nagar"). If neither has a location, do NOT invent one.`,
    `5. If "currentCategory" is already specific (Travel, ATM, Bank Transfer, Bills & Recharge, Loan & EMI, Credit Card Bill), keep that category and still generate a great cleanName & description.`,
    `6. Use "Personal Payments" for individual person-to-person transfers (credit or debit). Use "General UPI" only if an unknown merchant code cannot be identified.`,
    `Respond ONLY with a valid JSON array.`,
    ``,
    `Input:`,
    JSON.stringify(items)
  ].join('\n');

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: useGrounding ? undefined : 'application/json'
    }
  };

  if (useGrounding) {
    body.tools = [{ google_search: {} }];
  }

  for (const modelName of GEMINI_MODEL_FALLBACKS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch(`${getGeminiEndpoint(modelName)}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        const err = new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
        err.status = res.status;
        if (res.status === 404) {
          console.warn(`[AI Categorizer] Model ${modelName} returned 404, trying next fallback...`);
          continue;
        }
        throw err;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts
        ?.map(p => p.text || '')
        .join('')
        .trim();

      if (!rawText) return [];

      const jsonMatch = rawText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return [];

      const parsed = JSON.parse(jsonMatch[0]);
      return Array.isArray(parsed) ? parsed : [];
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error('All Gemini fallback models returned 404');
}

/**
 * Enriches parsed transactions with MerchantCache & Gemini AI category + description
 */
async function enrichTransactionsWithAI(transactions, options = {}) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return transactions;
  }

  const { userId, regionHint = 'Thanjavur, Tamil Nadu, India' } = options;

  // 1. Compute merchant keys (type-aware so credit & debit get distinct descriptions)
  const keyed = transactions.map((tx, idx) => ({
    idx,
    tx,
    key: normalizeMerchantKey(tx.counterparty || tx.narration || tx.note, tx.type || 'debit')
  }));

  const uniqueKeys = [...new Set(keyed.map(k => k.key).filter(Boolean))];

  // 2. Query MerchantCache (both user-specific overrides and GLOBAL shared cache)
  const cacheMap = new Map();
  if (uniqueKeys.length > 0) {
    try {
      const cachedRows = await prisma.merchantCache.findMany({
        where: {
          merchantKey: { in: uniqueKeys },
          userId: { in: userId ? [userId, 'GLOBAL'] : ['GLOBAL'] }
        }
      });

      // Populate GLOBAL first, then let user-specific verified rows take priority
      for (const row of cachedRows) {
        if (row.userId === 'GLOBAL' && !cacheMap.has(row.merchantKey)) {
          cacheMap.set(row.merchantKey, row);
        }
      }
      for (const row of cachedRows) {
        if (userId && row.userId === userId) {
          cacheMap.set(row.merchantKey, row);
        }
      }
    } catch (cacheErr) {
      console.warn('[AI Categorizer] Cache lookup skipped:', cacheErr.message);
    }
  }

  // 3. Apply cache hits for category/cleanName, and queue items needing a unique per-transaction description
  const toClassifyItems = [];

  for (const { idx, tx, key } of keyed) {
    if (key && cacheMap.has(key)) {
      const hit = cacheMap.get(key);
      if (hit.userVerified || GENERIC_CATEGORIES.has(tx.category)) {
        if (hit.category && VALID_CATEGORIES.includes(hit.category)) {
          tx.category = hit.category;
        }
        if (hit.cleanName) {
          tx.counterparty = hit.cleanName;
        }
      }
      // If Gemini key isn't configured, fall back to cached description
      if (!(process.env.GEMINI_API_KEY || '').trim() && hit.description && !tx.aiDescription) {
        tx.aiDescription = hit.description;
      }
    }

    // Queue each transaction missing aiDescription so every row gets a natural, unique description
    if (key && !tx.aiDescription) {
      toClassifyItems.push({
        index: idx,
        merchantKey: key,
        payee: tx.counterparty || tx.narration || tx.note || key,
        narration: tx.narration || tx.note || null,
        currentCategory: tx.category || null,
        type: tx.type || 'debit',
        amount: Number(tx.amount || 0),
        refNo: tx.refNo || null,
        date: tx.txnDate || tx.date ? new Date(tx.txnDate || tx.date).toISOString().slice(0, 10) : null
      });
    }
  }

  // 4. Call Gemini batch if GEMINI_API_KEY is configured and there are items needing classification/descriptions
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey && toClassifyItems.length > 0) {
    const batchItems = toClassifyItems.slice(0, 15);

    // Enrich unique unknown business names with free OpenStreetMap Nominatim place lookup in parallel
    const placeCache = new Map();
    await Promise.all(
      batchItems.map(async (item) => {
        if (!placeCache.has(item.payee)) {
          placeCache.set(item.payee, lookupPlaceOnline(item.payee));
        }
        const place = await placeCache.get(item.payee);
        if (place) {
          item.placeLookup = place.summary;
        }
      })
    );

    let aiResults = [];
    let usedSource = 'ai_search';

    try {
      aiResults = await callGeminiBatch(apiKey, batchItems, regionHint, true);
      lastAiDiagnostic = { status: 'ok', source: 'ai_search', count: aiResults.length, timestamp: new Date().toISOString() };
    } catch (groundErr) {
      // Fallback to plain Gemini Flash without Google Search grounding if restricted/429
      console.warn('[AI Categorizer] Search grounding fallback to standard Gemini:', groundErr.message);
      usedSource = 'ai';
      try {
        aiResults = await callGeminiBatch(apiKey, batchItems, regionHint, false);
        lastAiDiagnostic = { status: 'ok', source: 'ai_fallback', groundingError: groundErr.message, count: aiResults.length, timestamp: new Date().toISOString() };
      } catch (plainErr) {
        console.warn('[AI Categorizer] Gemini unavailable, using rule-based fallback:', plainErr.message);
        lastAiDiagnostic = { status: 'error', groundingError: groundErr.message, message: plainErr.message, timestamp: new Date().toISOString() };
        aiResults = [];
      }
    }

    // Map AI results by index (coerce to Number) & apply per-transaction descriptions directly
    const resultByIdx = new Map();
    for (let i = 0; i < aiResults.length; i++) {
      const r = aiResults[i];
      if (r && r.index !== undefined && r.index !== null) {
        resultByIdx.set(Number(r.index), r);
      }
    }

    for (let i = 0; i < batchItems.length; i++) {
      const item = batchItems[i];
      const r = resultByIdx.get(Number(item.index)) || aiResults[i];
      if (!r) continue;

      let chosenCategory = VALID_CATEGORIES.includes(r.category) ? r.category : null;
      if (!chosenCategory) {
        chosenCategory = r.isIndividual ? 'Personal Payments' : 'General UPI';
      }
      const cleanName = typeof r.cleanName === 'string' && r.cleanName.trim() ? r.cleanName.trim().slice(0, 60) : null;
      const description = typeof r.description === 'string' && r.description.trim() ? r.description.trim().slice(0, 120) : null;

      // Apply unique description & refined category/cleanName directly to this specific transaction
      const targetTx = transactions[item.index];
      if (targetTx) {
        if (description) targetTx.aiDescription = description;
        if (GENERIC_CATEGORIES.has(targetTx.category)) {
          targetTx.category = chosenCategory;
          if (cleanName) targetTx.counterparty = cleanName;
        }
      }

      if (!cacheMap.has(item.merchantKey)) {
        cacheMap.set(item.merchantKey, {
          merchantKey: item.merchantKey,
          cleanName,
          category: chosenCategory,
          description,
          source: usedSource,
          userVerified: false
        });

        try {
          await prisma.merchantCache.upsert({
            where: { merchantKey_userId: { merchantKey: item.merchantKey, userId: 'GLOBAL' } },
            update: { cleanName, category: chosenCategory, description, source: usedSource },
            create: {
              merchantKey: item.merchantKey,
              userId: 'GLOBAL',
              cleanName,
              category: chosenCategory,
              description,
              source: usedSource,
              userVerified: false
            }
          });
        } catch (saveErr) {
          console.warn('[AI Categorizer] Could not save cache entry:', saveErr.message);
        }
      }
    }
  }

  return transactions;
}

/**
 * Records a user's manual category edit so future syncs preserve their choice
 */
async function recordUserCategoryOverride(userId, rawPayee, category, description = null) {
  if (!userId || !rawPayee || !category) return;
  const merchantKey = normalizeMerchantKey(rawPayee);
  if (!merchantKey) return;

  try {
    await prisma.merchantCache.upsert({
      where: { merchantKey_userId: { merchantKey, userId } },
      update: {
        category,
        ...(description ? { description } : {}),
        source: 'user',
        userVerified: true
      },
      create: {
        merchantKey,
        userId,
        cleanName: rawPayee.slice(0, 60),
        category,
        description,
        source: 'user',
        userVerified: true
      }
    });
  } catch (err) {
    console.warn('[AI Categorizer] Failed to save user category override:', err.message);
  }
}

/**
 * Backfills aiDescription (and generic categories) for recent existing transactions missing descriptions
 */
async function enrichExistingMissingDescriptions(userId, limit = 25) {
  if (!userId || !(process.env.GEMINI_API_KEY || '').trim()) return 0;

  const missing = await prisma.transaction.findMany({
    where: {
      userId,
      wallet: 'UPI',
      aiDescription: null
    },
    orderBy: { date: 'desc' },
    take: limit
  });

  if (!missing || missing.length === 0) return 0;

  const workItems = missing.map(t => ({
    id: t.id,
    counterparty: t.counterparty,
    narration: t.note,
    note: t.note,
    category: t.category,
    type: t.type,
    amount: t.amount,
    refNo: t.refNo,
    date: t.date,
    aiDescription: null
  }));

  await enrichTransactionsWithAI(workItems, { userId });

  let updatedCount = 0;
  for (let i = 0; i < missing.length; i++) {
    const orig = missing[i];
    const enriched = workItems[i];
    if (enriched.aiDescription || (enriched.category && enriched.category !== orig.category) || (enriched.counterparty && enriched.counterparty !== orig.counterparty)) {
      await prisma.transaction.update({
        where: { id: orig.id },
        data: {
          ...(enriched.aiDescription ? { aiDescription: enriched.aiDescription } : {}),
          ...(enriched.category && enriched.category !== orig.category ? { category: enriched.category } : {}),
          ...(enriched.counterparty && enriched.counterparty !== orig.counterparty ? { counterparty: enriched.counterparty } : {})
        }
      });
      updatedCount++;
    }
  }
  return updatedCount;
}

module.exports = {
  VALID_CATEGORIES,
  normalizeMerchantKey,
  enrichTransactionsWithAI,
  enrichExistingMissingDescriptions,
  recordUserCategoryOverride,
  getLastAiDiagnostic: () => lastAiDiagnostic
};
