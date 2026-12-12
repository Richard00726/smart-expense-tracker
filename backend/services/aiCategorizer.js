/**
 * AI Merchant Categorizer & Description Service
 * Uses Google Gemini (gemini-2.5-flash) with Search Grounding + PostgreSQL MerchantCache.
 * Falls back safely to rule-based categories if GEMINI_API_KEY is unset or quota is reached.
 */

const prisma = require('../prismaClient');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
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
function normalizeMerchantKey(rawText) {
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

  return text
    .toUpperCase()
    .replace(/\b\d{6,}\b/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

/**
 * Calls Gemini API with optional Google Search Grounding
 */
async function callGeminiBatch(apiKey, items, regionHint, useGrounding = true) {
  const prompt = [
    `You are a financial transaction classifier for an Indian bank & UPI expense tracker.`,
    `Region context: ${regionHint || 'Tamil Nadu, India'}.`,
    `For each transaction below, identify what business, shop, service, or individual the payee is.`,
    `Provide a JSON object for every item:`,
    `- index: exact input index`,
    `- cleanName: proper readable shop/person/service name`,
    `- category: MUST be strictly one of: ${VALID_CATEGORIES.join(', ')}`,
    `- description: concise 1-line description (max 75 chars) explaining what the shop/service/payment is and its city/location if known (e.g., "Rice retailer & grain store (Thanjavur)", "Indian Railways ticket payment", "ATM cash withdrawal")`,
    `- isIndividual: true if the payee is clearly a personal name (not a shop/company), else false`,
    `Rules:`,
    `- If the item already has a specific non-generic currentCategory (like Travel, ATM, Bank Transfer, Bills & Recharge, Loan & EMI, Credit Card Bill), keep that category and still generate cleanName and description.`,
    `- Use "Personal Payments" for individual person-to-person transfers (both credit and debit).`,
    `- Use "General UPI" only if the payee is a generic/unknown merchant code (like "SHOP 2") and cannot be identified.`,
    `- Never invent account numbers. Respond ONLY with a valid JSON array matching the input indices.`,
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

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(`${getGeminiEndpoint()}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      const err = new Error(`Gemini API ${res.status}: ${errText.slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text || '')
      .join('')
      .trim();

    if (!rawText) return [];

    // Strip markdown code fences if present
    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];

    const parsed = JSON.parse(jsonMatch[0]);
    return Array.isArray(parsed) ? parsed : [];
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Enriches parsed transactions with MerchantCache & Gemini AI category + description
 */
async function enrichTransactionsWithAI(transactions, options = {}) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return transactions;
  }

  const { userId, regionHint = 'Thanjavur, Tamil Nadu, India' } = options;

  // 1. Compute merchant keys
  const keyed = transactions.map((tx, idx) => ({
    idx,
    tx,
    key: normalizeMerchantKey(tx.counterparty || tx.narration || tx.note)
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

  // 3. Apply cache hits & collect uncached generic items for one AI batch
  const toClassifyMap = new Map(); // merchantKey -> sample payload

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
        if (hit.description) {
          tx.aiDescription = hit.description;
        }
      } else if (hit.description && !tx.aiDescription) {
        tx.aiDescription = hit.description;
      }
      continue;
    }

    // Queue ALL uncached transactions so both category (if generic) and aiDescription are generated & cached
    if (key && !toClassifyMap.has(key)) {
      toClassifyMap.set(key, {
        index: idx,
        merchantKey: key,
        payee: tx.counterparty || tx.narration || tx.note || key,
        currentCategory: tx.category || null,
        type: tx.type || 'debit',
        amount: Number(tx.amount || 0)
      });
    }
  }

  // 4. Call Gemini batch if GEMINI_API_KEY is configured and there are unknown payees
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey && toClassifyMap.size > 0) {
    const batchItems = Array.from(toClassifyMap.values()).slice(0, 15);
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

    // Map AI results by index (coerce to Number) & fallback by merchantKey if Gemini re-indexed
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

    // Apply newly cached AI results to all matching transactions in this batch
    for (const { tx, key } of keyed) {
      if (!key || !cacheMap.has(key)) continue;
      const hit = cacheMap.get(key);
      if (hit.description) {
        tx.aiDescription = hit.description;
      }
      if (GENERIC_CATEGORIES.has(tx.category)) {
        if (hit.category) tx.category = hit.category;
        if (hit.cleanName) tx.counterparty = hit.cleanName;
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
