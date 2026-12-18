const ALLOWED_OWNER_ID = 1604405483;
const MAX_AUTH_AGE_SEC = 86400; // 24 hours TTL

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Telegram-Init-Data",
  "Access-Control-Max-Age": "86400"
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

function isValidIsoDate(str) {
  if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split("-").map(Number);
  if (y < 2000 || y > 2100) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const PAYDAY_DAY = 7;

function isValidYearMonth(ym) {
  return typeof ym === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(ym.trim());
}

function getTodayVilniusIso() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Vilnius",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date()).slice(0, 10);
}

function getCurrentYearMonthVilnius() {
  return getTodayVilniusIso().slice(0, 7);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function getDaysInYearMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function getPayCycleInfo(isoDateStr) {
  const refDate = isValidIsoDate(isoDateStr) ? isoDateStr.trim() : getTodayVilniusIso();
  const [y, m, d] = refDate.split("-").map(Number);

  let startY, startM, endY, endM;
  if (d >= PAYDAY_DAY) {
    startY = y;
    startM = m;
    endY = m === 12 ? y + 1 : y;
    endM = m === 12 ? 1 : m + 1;
  } else {
    startY = m === 1 ? y - 1 : y;
    startM = m === 1 ? 12 : m - 1;
    endY = y;
    endM = m;
  }

  const startYm = `${startY}-${pad2(startM)}`;
  const endYm = `${endY}-${pad2(endM)}`;
  const cycleStart = `${startYm}-${pad2(PAYDAY_DAY)}`;
  const cycleEnd = `${endYm}-${pad2(PAYDAY_DAY - 1)}`;
  const nextPayday = `${endYm}-${pad2(PAYDAY_DAY)}`;

  const todayUtc = Date.UTC(y, m - 1, d);
  const nextPaydayUtc = Date.UTC(endY, endM - 1, PAYDAY_DAY);
  const remainingDays = Math.max(1, Math.round((nextPaydayUtc - todayUtc) / 86400000));

  return {
    today: refDate,
    cycleKey: cycleStart,
    cycleStart,
    cycleEnd,
    nextPayday,
    startYm,
    endYm,
    remainingDays
  };
}

function getBillCycleOccurrence(dayOfMonth, cycleInfo) {
  const dayNum = Math.min(31, Math.max(1, Number(dayOfMonth) || 1));
  if (dayNum >= PAYDAY_DAY) {
    const [sy, sm] = cycleInfo.startYm.split("-").map(Number);
    const effDay = Math.min(dayNum, getDaysInYearMonth(sy, sm));
    return {
      dueYearMonth: cycleInfo.startYm,
      dueDate: `${cycleInfo.startYm}-${pad2(effDay)}`,
      effectiveDay: effDay,
      adjusted: effDay !== dayNum
    };
  }
  const [ey, em] = cycleInfo.endYm.split("-").map(Number);
  const effDay = Math.min(dayNum, getDaysInYearMonth(ey, em));
  return {
    dueYearMonth: cycleInfo.endYm,
    dueDate: `${cycleInfo.endYm}-${pad2(effDay)}`,
    effectiveDay: effDay,
    adjusted: effDay !== dayNum
  };
}

function validateNonNegativeMoney(raw, allowZero) {
  if (raw === null || raw === undefined || typeof raw === "boolean" || typeof raw === "object") {
    return { ok: false, error: "Invalid amount: number is required" };
  }
  const str = String(raw).trim();
  if (!str || !/^\+?\d+(?:[.,]\d+)?$/.test(str)) {
    return { ok: false, error: "Invalid amount: must be a non-negative number" };
  }
  const num = Number(str.replace(",", "."));
  if (!Number.isFinite(num) || num > 100000000) {
    return { ok: false, error: "Invalid amount: out of range" };
  }
  const cents = Math.round(num * 100);
  if (allowZero ? cents < 0 : cents <= 0) {
    return { ok: false, error: allowZero ? "Invalid amount: must be >= 0" : "Invalid amount: must be at least 0.01" };
  }
  return { ok: true, value: Number((cents / 100).toFixed(2)), cents };
}

function validateSignedMoney(raw) {
  if (raw === null || raw === undefined || typeof raw === "boolean" || typeof raw === "object") {
    return { ok: false, error: "Invalid balance: number is required" };
  }
  const str = String(raw).trim().replace(/\s+/g, "").replace(/[−–]/g, "-");
  if (!str || !/^[+-]?\d+(?:[.,]\d+)?$/.test(str)) {
    return { ok: false, error: "Invalid balance: must be a valid number" };
  }
  const num = Number(str.replace(",", "."));
  if (!Number.isFinite(num) || Math.abs(num) > 100000000) {
    return { ok: false, error: "Invalid balance: out of range" };
  }
  const cents = Math.round(num * 100);
  return { ok: true, value: Number((cents / 100).toFixed(2)), cents };
}

function validateBillPayload(bill) {
  if (!bill || typeof bill !== "object" || Array.isArray(bill)) {
    return { ok: false, error: "Invalid bill payload" };
  }
  const name = String(bill.name ?? "").trim();
  if (!name || name.length > 80) {
    return { ok: false, error: "Invalid bill name: 1 to 80 characters required" };
  }
  const amtRes = validateNonNegativeMoney(bill.amount, false);
  if (!amtRes.ok) {
    return { ok: false, error: amtRes.error };
  }
  const dayNum = Number(bill.dayOfMonth);
  if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
    return { ok: false, error: "Invalid dayOfMonth: integer 1..31 required" };
  }
  const enabled = bill.enabled === undefined ? true : Boolean(bill.enabled);
  return {
    ok: true,
    data: { name, amount: amtRes.value, dayOfMonth: dayNum, enabled }
  };
}

async function loadBalanceState(db) {
  const owner = String(ALLOWED_OWNER_ID);

  const txAgg = await db.prepare(
    `SELECT
       COUNT(*) AS txCount,
       COALESCE(SUM(CASE WHEN type = 'income' THEN CAST(ROUND(amount * 100) AS INTEGER) ELSE 0 END), 0) AS incomeCents,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN CAST(ROUND(amount * 100) AS INTEGER) ELSE 0 END), 0) AS expenseCents
     FROM transactions
     WHERE userId = ? OR userId IS NULL`
  ).bind(owner).first();

  const adjAgg = await db.prepare(
    `SELECT
       COUNT(*) AS adjCount,
       COALESCE(SUM(deltaCents), 0) AS adjTotalCents
     FROM balance_adjustments
     WHERE userId = ?`
  ).bind(owner).first();

  const lastAdjRow = await db.prepare(
    `SELECT id, date, deltaCents, targetBalanceCents, previousBalanceCents, cycleKey, externalId, createdAt
     FROM balance_adjustments
     WHERE userId = ?
     ORDER BY id DESC
     LIMIT 1`
  ).bind(owner).first();

  const txCount = Number(txAgg?.txCount || 0);
  const txIncomeCents = Number(txAgg?.incomeCents || 0);
  const txExpenseCents = Number(txAgg?.expenseCents || 0);
  const txNetCents = txIncomeCents - txExpenseCents;
  const adjustmentsCount = Number(adjAgg?.adjCount || 0);
  const adjustmentsTotalCents = Number(adjAgg?.adjTotalCents || 0);
  const balanceCents = txNetCents + adjustmentsTotalCents;

  return {
    txCount,
    txIncomeCents,
    txExpenseCents,
    txNetCents,
    txIncome: Number((txIncomeCents / 100).toFixed(2)),
    txExpense: Number((txExpenseCents / 100).toFixed(2)),
    txNet: Number((txNetCents / 100).toFixed(2)),
    adjustmentsCount,
    adjustmentsTotalCents,
    adjustmentsTotal: Number((adjustmentsTotalCents / 100).toFixed(2)),
    balanceCents,
    balance: Number((balanceCents / 100).toFixed(2)),
    lastAdjustment: lastAdjRow
      ? {
          id: Number(lastAdjRow.id),
          date: String(lastAdjRow.date || "").slice(0, 10),
          deltaCents: Number(lastAdjRow.deltaCents || 0),
          delta: Number((Number(lastAdjRow.deltaCents || 0) / 100).toFixed(2)),
          targetBalanceCents: Number(lastAdjRow.targetBalanceCents || 0),
          targetBalance: Number((Number(lastAdjRow.targetBalanceCents || 0) / 100).toFixed(2)),
          previousBalanceCents: Number(lastAdjRow.previousBalanceCents || 0),
          previousBalance: Number((Number(lastAdjRow.previousBalanceCents || 0) / 100).toFixed(2)),
          cycleKey: String(lastAdjRow.cycleKey || ""),
          externalId: String(lastAdjRow.externalId || ""),
          createdAt: lastAdjRow.createdAt
        }
      : null
  };
}

async function loadPlannerState(db, refDateOrYm) {
  let refDateIso = getTodayVilniusIso();
  if (isValidIsoDate(refDateOrYm)) {
    refDateIso = refDateOrYm.trim();
  } else if (isValidYearMonth(refDateOrYm)) {
    // Совместимость: если передан только YYYY-MM, берём 7-е число этого месяца (начало цикла этого месяца)
    refDateIso = `${refDateOrYm.trim()}-07`;
  }

  const cycle = getPayCycleInfo(refDateIso);
  const owner = String(ALLOWED_OWNER_ID);

  const settingsRow = await db.prepare(
    `SELECT monthlySavingsGoal FROM planner_settings WHERE userId = ? LIMIT 1`
  ).bind(owner).first();

  const cycleSavingsRow = await db.prepare(
    `SELECT savingsExcluded FROM cycle_savings_state WHERE userId = ? AND cycleKey = ? LIMIT 1`
  ).bind(owner, cycle.cycleKey).first();

  const billsRes = await db.prepare(
    `SELECT id, name, amount, dayOfMonth, enabled
     FROM recurring_bills
     WHERE userId = ?
     ORDER BY dayOfMonth ASC, id ASC`
  ).bind(owner).all();

  const paymentsRes = await db.prepare(
    `SELECT billId, yearMonth FROM bill_payments WHERE userId = ? AND yearMonth IN (?, ?)`
  ).bind(owner, cycle.startYm, cycle.endYm).all();

  const paidKeySet = new Set(
    (paymentsRes.results || []).map((p) => `${Number(p.billId)}:${String(p.yearMonth)}`)
  );
  const rawBills = billsRes.results || [];

  return {
    yearMonth: cycle.today.slice(0, 7),
    cycle,
    configured: Boolean(settingsRow) || rawBills.length > 0,
    monthlySavingsGoal: settingsRow ? Number(Number(settingsRow.monthlySavingsGoal || 0).toFixed(2)) : 0,
    savingsExcludedForCycle: Number(cycleSavingsRow?.savingsExcluded || 0) === 1,
    bills: rawBills.map((b) => {
      const idNum = Number(b.id);
      const dayNum = Number(b.dayOfMonth);
      const occ = getBillCycleOccurrence(dayNum, cycle);
      const isPaid = paidKeySet.has(`${idNum}:${occ.dueYearMonth}`);
      return {
        id: String(idNum),
        name: String(b.name || ""),
        amount: Number(Number(b.amount || 0).toFixed(2)),
        dayOfMonth: dayNum,
        enabled: Number(b.enabled) !== 0,
        dueYearMonth: occ.dueYearMonth,
        dueDate: occ.dueDate,
        effectiveDay: occ.effectiveDay,
        adjusted: occ.adjusted,
        paid: isPaid,
        paidMonth: isPaid ? occ.dueYearMonth : null
      };
    })
  };
}

function validateAndNormalizeTx(tx) {
  if (!tx || typeof tx !== "object" || Array.isArray(tx)) {
    return { ok: false, error: "Invalid transaction payload: expected an object" };
  }

  const txType = tx.type;
  if (txType !== "income" && txType !== "expense") {
    return { ok: false, error: `Invalid operation type '${String(txType ?? "")}': must be 'income' or 'expense'` };
  }

  if (tx.amount === null || tx.amount === undefined || typeof tx.amount === "boolean" || typeof tx.amount === "object") {
    return { ok: false, error: "Invalid amount: amount is required" };
  }

  const rawAmountStr = String(tx.amount).trim();
  if (!rawAmountStr || !/^\+?\d+(?:[.,]\d+)?$/.test(rawAmountStr)) {
    return { ok: false, error: "Invalid amount: must be a positive number" };
  }

  const numAmount = Number(rawAmountStr.replace(",", "."));
  if (!Number.isFinite(numAmount) || numAmount <= 0 || numAmount > 100000000) {
    return { ok: false, error: "Invalid amount: must be a finite positive number greater than 0" };
  }

  const amountCents = Math.round(numAmount * 100) / 100;
  if (amountCents <= 0) {
    return { ok: false, error: "Invalid amount: must be at least 0.01" };
  }

  const dateStr = typeof tx.date === "string" ? tx.date.trim().slice(0, 10) : "";
  if (!isValidIsoDate(dateStr)) {
    return { ok: false, error: `Invalid date '${dateStr}': must be a valid YYYY-MM-DD calendar date` };
  }

  const rawCat = tx.category !== undefined && tx.category !== null ? String(tx.category).trim() : "";
  if (rawCat.length > 60) {
    return { ok: false, error: "Invalid category: maximum length is 60 characters" };
  }

  const rawDesc = String(tx.description ?? tx.merchant ?? "").trim();
  if (rawDesc.length > 250) {
    return { ok: false, error: "Invalid description: maximum length is 250 characters" };
  }

  const passedExtId = tx.externalId !== undefined && tx.externalId !== null ? String(tx.externalId).trim() : "";
  if (passedExtId.length > 120) {
    return { ok: false, error: "Invalid externalId: maximum length is 120 characters" };
  }

  const catStr = autoCategorizeLT(rawDesc, txType, rawCat);
  const descStr = rawDesc || catStr || "Операция";

  return {
    ok: true,
    data: {
      dateStr,
      txType,
      amount: Number(amountCents.toFixed(2)),
      catStr,
      descStr,
      passedExtId
    }
  };
}

function autoCategorizeLT(description, type, explicitCategory) {
  const expCat = String(explicitCategory || "").trim();
  const isGeneric = !expCat || expCat === "Авто" || expCat === "Разное" || expCat === "Другое" || expCat === "Прочее";

  if (!isGeneric) return expCat;

  const d = String(description || "").toLowerCase();
  if (type === "income") {
    if (d.includes("atlyginimas") || d.includes("alga") || d.includes("зарплат") || d.includes("salary") || d.includes("swedbank")) return "Зарплата";
    if (d.includes("grazinimas") || d.includes("grąžinimas") || d.includes("refund") || d.includes("возврат")) return "Возврат средств";
    if (d.includes("dovana") || d.includes("подарок")) return "Подарки";
    return expCat || "Дополнительный доход";
  }
  if (/maxima|lidl|iki|rimi|norfa|silas|šilas|express market|vynoteka|barbora|assorti|aibe|aibė/.test(d)) return "Продукты";
  if (/caffeine|vero cafe|huracan|starbucks|wolt|bolt food|mcdonald|hesburger|kfc|subway|grill london|talutti|cancan|cili|чили|dodo|caif|paul|crustum/.test(d)) return "Кафе и доставка";
  if (/ignitis|vilniaus vandenys|energija|nuoma|аренда|квартира|busto|коммунал|telia|bite|bitė|tele2|cgates/.test(d)) return "Жильё";
  if (/bolt|uber|citybee|spark|trafik|judu|ltg link|viada|circle k|neste|emsi|baltic petroleum|orlen|stova|unipark/.test(d)) return "Транспорт";
  if (/eurovaistine|eurovaistinė|camelia|gintarine|gintarinė|benu|apotheka|kardiolita|antėja|anteja|klinika|аптека/.test(d)) return "Здоровье";
  if (/spotify|netflix|youtube|apple\.com\/bill|apple|google|icloud|chatgpt|openai|playstation|steam/.test(d)) return "Подписки";
  if (/forum cinemas|multikino|apollo|bilietai|акрополис|ozas|panorama/.test(d)) return "Развлечения";
  if (/senukai|ermitazas|ermitažas|ikea|depo|pepco|jysk|zara|h&m|about you|zalando|vinted|pigu\.lt|varle|varlė|kesko|topline|topocentras/.test(d)) return "Покупки";
  if (/совместн|общие|на двоих|shared/.test(d)) return "Совместные расходы";
  return expCat || "Разное";
}

async function verifyTelegramInitData(initData, botToken) {
  if (!initData || typeof initData !== "string") {
    return { ok: false, reason: "Missing initData" };
  }

  let params;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return { ok: false, reason: "Malformed initData" };
  }

  const hash = params.get("hash");
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) {
    return { ok: false, reason: "Missing or invalid hash in initData" };
  }

  const authDateStr = params.get("auth_date");
  if (!authDateStr || !/^\d+$/.test(authDateStr)) {
    return { ok: false, reason: "Missing or invalid auth_date in initData" };
  }

  const authDateSec = parseInt(authDateStr, 10);
  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDateSec > MAX_AUTH_AGE_SEC) {
    return { ok: false, reason: "Expired initData (auth_date exceeded 24h TTL)" };
  }
  if (authDateSec - nowSec > 300) {
    return { ok: false, reason: "Invalid auth_date (timestamp in the future)" };
  }

  const userStr = params.get("user");
  if (!userStr) {
    return { ok: false, reason: "Missing user object in initData" };
  }

  let userObj;
  try {
    userObj = JSON.parse(userStr);
  } catch {
    return { ok: false, reason: "Invalid user JSON in initData" };
  }

  const userId = Number(userObj?.id);
  if (!Number.isInteger(userId) || userId !== ALLOWED_OWNER_ID) {
    return { ok: false, reason: "Forbidden: user.id mismatch" };
  }

  if (!botToken || typeof botToken !== "string" || botToken.trim().length < 20) {
    return { ok: false, reason: "Server configuration error: TELEGRAM_BOT_TOKEN is not configured" };
  }

  // Construct dataCheckString
  const pairs = [];
  for (const [k, v] of params.entries()) {
    if (k !== "hash") {
      pairs.push(`${k}=${v}`);
    }
  }
  pairs.sort();
  const dataCheckString = pairs.join("\n");

  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode("WebAppData"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const secretBytes = await crypto.subtle.sign("HMAC", keyMaterial, enc.encode(botToken.trim()));

  const secretKey = await crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const sigBytes = await crypto.subtle.sign("HMAC", secretKey, enc.encode(dataCheckString));
  const computedHash = Array.from(new Uint8Array(sigBytes))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  if (computedHash.toLowerCase() !== hash.toLowerCase()) {
    return { ok: false, reason: "Invalid HMAC-SHA256 signature" };
  }

  return { ok: true, userId: ALLOWED_OWNER_ID };
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. CORS Preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    // 2. Health check
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return jsonResponse({
        ok: true,
        service: "pulse-api",
        version: "2.0.1",
        engine: "Cloudflare Workers + D1",
        time: new Date().toISOString()
      });
    }

    // 3. Отключённые маршруты бота (возвращают 404, не читают и не пишут в D1)
    if (url.pathname === "/telegram-webhook" || url.pathname === "/webhook/telegram") {
      return jsonResponse({ ok: false, error: "Route disabled: Telegram bot webhook is not supported in this release" }, 404);
    }

    // 3.6 Маршрут для iPhone Shortcuts (/api/shortcut или /shortcut)
    if (url.pathname === "/api/shortcut" || url.pathname === "/shortcut") {
      if (request.method !== "POST") {
        return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
      }

      // Проверка отдельного секрета Shortcuts
      const expectedSecret = env.SHORTCUTS_API_KEY;
      if (!expectedSecret || typeof expectedSecret !== "string" || expectedSecret.trim().length < 8) {
        return jsonResponse({ ok: false, error: "Server configuration error: SHORTCUTS_API_KEY is not configured" }, 500);
      }

      const authHeader = (
        request.headers.get("x-shortcut-key") ||
        request.headers.get("x-api-key") ||
        request.headers.get("authorization") ||
        ""
      ).trim();

      const providedKey = authHeader.toLowerCase().startsWith("bearer ")
        ? authHeader.slice(7).trim()
        : authHeader;

      if (!providedKey || providedKey !== expectedSecret.trim()) {
        return jsonResponse({ ok: false, error: "Unauthorized: Invalid or missing shortcut secret" }, 401);
      }

      let payload = {};
      try {
        payload = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
      }

      // Валидация суммы (обязательное поле)
      const rawAmountStr = String(payload.amount ?? payload.sum ?? "").trim();
      if (!rawAmountStr) {
        return jsonResponse({ ok: false, error: "Invalid amount: amount field is required" }, 400);
      }

      const normalizedAmountStr = rawAmountStr.replace(/[^0-9.,-]/g, "").replace(",", ".");
      const numAmount = Number(normalizedAmountStr);
      if (isNaN(numAmount) || numAmount <= 0) {
        return jsonResponse({ ok: false, error: "Invalid amount: must be a positive number greater than 0" }, 400);
      }
      const amount = Number(numAmount.toFixed(2));

      // Продавец / описание
      const merchant = String(payload.merchant || payload.vendor || payload.description || payload.name || "Оплата Apple Pay").trim() || "Оплата Apple Pay";

      // Дата
      let dateStr = "";
      if (payload.date && typeof payload.date === "string") {
        const parsed = new Date(payload.date);
        if (!isNaN(parsed.getTime())) {
          dateStr = payload.date.slice(0, 10);
        }
      }
      if (!dateStr) {
        const now = new Date();
        dateStr = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Europe/Vilnius",
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        }).format(now);
      }

      // Категория
      const explicitCat = String(payload.category || "").trim();
      const category = autoCategorizeLT(merchant, "expense", explicitCat);

      // Защита от дублей (Deduplication)
      // 1. По переданному externalId
      const passedExtId = String(payload.externalId || payload.id || payload.transactionId || "").trim();
      if (passedExtId) {
        const existingByExt = await env.DB.prepare(
          `SELECT id, date, type, amount, category, description, externalId, userId, createdAt
           FROM transactions
           WHERE externalId = ?`
        ).bind(passedExtId).first();

        if (existingByExt) {
          return jsonResponse({
            ok: true,
            status: "duplicate_ignored",
            message: "Duplicate ignored: transaction with this externalId already exists",
            transaction: {
              id: existingByExt.id,
              externalId: existingByExt.externalId,
              date: existingByExt.date,
              type: existingByExt.type,
              amount: Number(existingByExt.amount),
              category: existingByExt.category,
              description: existingByExt.description
            }
          });
        }
      }

      // 2. По идентичной сумме, продавцу и дате за последние 5 минут (если externalId не был передан явно)
      const existingRecent = await env.DB.prepare(
        `SELECT id, date, type, amount, category, description, externalId, userId, createdAt
         FROM transactions
         WHERE type = 'expense'
           AND abs(amount - ?) < 0.001
           AND description = ?
           AND date = ?
           AND datetime(createdAt) >= datetime('now', '-5 minutes')
         ORDER BY id DESC LIMIT 1`
      ).bind(amount, merchant, dateStr).first();

      if (existingRecent) {
        return jsonResponse({
          ok: true,
          status: "duplicate_ignored",
          message: "Duplicate ignored: identical transaction recorded within the last 5 minutes",
          transaction: {
            id: existingRecent.id,
            externalId: existingRecent.externalId,
            date: existingRecent.date,
            type: existingRecent.type,
            amount: Number(existingRecent.amount),
            category: existingRecent.category,
            description: existingRecent.description
          }
        });
      }

      // Создаём запись в transactions (ТОЛЬКО в transactions, НЕ в expenses)
      const finalExtId = passedExtId || `ios-${dateStr}-${amount.toFixed(2)}-${Date.now()}`;

      const res = await env.DB.prepare(
        `INSERT INTO transactions (date, type, amount, category, description, externalId, userId)
         VALUES (?, 'expense', ?, ?, ?, ?, ?)`
      ).bind(dateStr, amount, category, merchant, finalExtId, String(ALLOWED_OWNER_ID)).run();

      return jsonResponse({
        ok: true,
        status: "created",
        message: "Transaction created successfully",
        transaction: {
          id: res.meta.last_row_id,
          externalId: finalExtId,
          date: dateStr,
          type: "expense",
          amount: Number(amount.toFixed(2)),
          category,
          description: merchant,
          userId: String(ALLOWED_OWNER_ID)
        }
      }, 201);
    }

    // 4. Mini App API (/api, /webhook/finance-mini-app-test или root POST)
    if (request.method !== "POST") {
      return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
    }

    // Проверка заголовков и тела на initData
    const headerInitData = request.headers.get("x-telegram-init-data") || "";
    const bodyInitData = body.initData || body.payload?.initData || "";

    if (headerInitData && bodyInitData && headerInitData !== bodyInitData) {
      return jsonResponse({ ok: false, error: "Forbidden: Conflicting initData between header and body" }, 403);
    }

    const initDataRaw = (headerInitData || bodyInitData).trim();

    // Строгая проверка HMAC
    const authResult = await verifyTelegramInitData(initDataRaw, env.TELEGRAM_BOT_TOKEN);
    if (!authResult.ok) {
      return jsonResponse({ ok: false, error: authResult.reason || "Unauthorized request" }, 403);
    }

    const action = String(body.action || "").trim().toLowerCase();
    const payload = body.payload || body;

    // ACTION: list
    if (action === "list" || action === "summary" || action === "analytics") {
      const owner = String(ALLOWED_OWNER_ID);

      const [txListRes, catAggRes, balanceState, planner] = await Promise.all([
        env.DB.prepare(
          `SELECT id, date, type, amount, category, description, externalId, userId, createdAt
           FROM transactions
           WHERE userId = ? OR userId IS NULL
           ORDER BY date DESC, createdAt DESC, id DESC
           LIMIT 500`
        ).bind(owner).all(),
        env.DB.prepare(
          `SELECT category,
                  COALESCE(SUM(CAST(ROUND(amount * 100) AS INTEGER)), 0) AS totalCents
           FROM transactions
           WHERE userId = ? OR userId IS NULL
           GROUP BY category`
        ).bind(owner).all(),
        loadBalanceState(env.DB),
        loadPlannerState(env.DB, payload?.date || payload?.yearMonth)
      ]);

      const rawItems = txListRes.results || [];
      const allFormatted = rawItems.map(r => {
        const amt = Number(r.amount) || 0;
        const txType = r.type === "income" ? "income" : "expense";
        const cat = r.category || "Разное";
        return {
          id: r.id,
          externalId: String(r.externalId || ""),
          amount: Number(amt.toFixed(2)),
          type: txType,
          category: cat,
          description: String(r.description || ""),
          date: String(r.date || "").slice(0, 10),
          createdAt: r.createdAt,
          userId: String(r.userId || ALLOWED_OWNER_ID)
        };
      });

      let sharedExpenseCents = 0;
      const byCategory = {};
      for (const row of (catAggRes.results || [])) {
        const cat = row.category || "Разное";
        const cents = Number(row.totalCents || 0);
        byCategory[cat] = Number((cents / 100).toFixed(2));
        if (cat === "Совместные расходы") sharedExpenseCents += cents;
      }

      return jsonResponse({
        ok: true,
        transactions: allFormatted,
        planner,
        balanceState,
        summary: {
          currency: "EUR",
          income: balanceState.txIncome,
          expense: balanceState.txExpense,
          txBalance: balanceState.txNet,
          adjustmentsTotal: balanceState.adjustmentsTotal,
          balance: balanceState.balance,
          sharedExpense: Number((sharedExpenseCents / 100).toFixed(2)),
          count: balanceState.txCount,
          byCategory
        }
      });
    }

    // ACTION: planner_get
    if (action === "planner_get") {
      const [planner, balanceState] = await Promise.all([
        loadPlannerState(env.DB, payload?.date || payload?.yearMonth),
        loadBalanceState(env.DB)
      ]);
      return jsonResponse({
        ok: true,
        action: "planner_get",
        planner,
        balanceState
      });
    }

    // ACTION: savings_goal_set
    if (action === "savings_goal_set") {
      const amtRes = validateNonNegativeMoney(payload.monthlySavingsGoal ?? payload.amount, true);
      if (!amtRes.ok) {
        return jsonResponse({ ok: false, error: amtRes.error }, 400);
      }
      const owner = String(ALLOWED_OWNER_ID);
      await env.DB.prepare(
        `INSERT INTO planner_settings (userId, monthlySavingsGoal, updatedAt)
         VALUES (?, ?, datetime('now'))
         ON CONFLICT(userId) DO UPDATE SET
           monthlySavingsGoal = excluded.monthlySavingsGoal,
           updatedAt = datetime('now')`
      ).bind(owner, amtRes.value).run();

      const planner = await loadPlannerState(env.DB, payload?.date || payload?.yearMonth);
      return jsonResponse({
        ok: true,
        action: "savings_goal_set",
        planner
      });
    }

    // ACTION: cycle_savings_set (отметка, что накопления текущего цикла уже исключены/отложены)
    if (action === "cycle_savings_set") {
      if (typeof payload.savingsExcluded !== "boolean") {
        return jsonResponse({ ok: false, error: "Invalid savingsExcluded flag: boolean required" }, 400);
      }
      const refDate = isValidIsoDate(payload?.date) ? payload.date.trim() : getTodayVilniusIso();
      const cycle = getPayCycleInfo(refDate);
      const targetCycleKey = isValidIsoDate(payload?.cycleKey) ? payload.cycleKey.trim() : cycle.cycleKey;
      const owner = String(ALLOWED_OWNER_ID);

      await env.DB.prepare(
        `INSERT INTO cycle_savings_state (userId, cycleKey, savingsExcluded, updatedAt)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(userId, cycleKey) DO UPDATE SET
           savingsExcluded = excluded.savingsExcluded,
           updatedAt = datetime('now')`
      ).bind(owner, targetCycleKey, payload.savingsExcluded ? 1 : 0).run();

      const [planner, balanceState] = await Promise.all([
        loadPlannerState(env.DB, refDate),
        loadBalanceState(env.DB)
      ]);
      return jsonResponse({
        ok: true,
        action: "cycle_savings_set",
        planner,
        balanceState
      });
    }

    // ACTION: balance_reconcile (ручная сверка фактического остатка — хранится отдельно от transactions)
    if (action === "balance_reconcile") {
      const targetRes = validateSignedMoney(payload.actualBalance ?? payload.targetBalance);
      if (!targetRes.ok) {
        return jsonResponse({ ok: false, error: targetRes.error }, 400);
      }
      const refDate = isValidIsoDate(payload?.date) ? payload.date.trim() : getTodayVilniusIso();
      const cycle = getPayCycleInfo(refDate);
      const owner = String(ALLOWED_OWNER_ID);

      const rawExtId = payload.externalId !== undefined && payload.externalId !== null ? String(payload.externalId).trim() : "";
      if (rawExtId.length > 120) {
        return jsonResponse({ ok: false, error: "Invalid externalId: maximum length is 120 characters" }, 400);
      }
      const extId = rawExtId || `reconcile-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

      // Идемпотентная проверка при повторной отправке после потери ответа
      if (rawExtId) {
        const existingAdj = await env.DB.prepare(
          `SELECT id, deltaCents FROM balance_adjustments WHERE externalId = ? AND userId = ? LIMIT 1`
        ).bind(rawExtId, owner).first();
        if (existingAdj) {
          const [balanceState, planner] = await Promise.all([
            loadBalanceState(env.DB),
            loadPlannerState(env.DB, refDate)
          ]);
          return jsonResponse({
            ok: true,
            action: "balance_reconcile",
            status: "duplicate_ignored",
            deduplicated: true,
            delta: Number((Number(existingAdj.deltaCents || 0) / 100).toFixed(2)),
            balanceState,
            planner
          });
        }
      }

      // Если передан флаг исключения накоплений для текущего цикла — обновляем его
      if (typeof payload.savingsExcluded === "boolean") {
        await env.DB.prepare(
          `INSERT INTO cycle_savings_state (userId, cycleKey, savingsExcluded, updatedAt)
           VALUES (?, ?, ?, datetime('now'))
           ON CONFLICT(userId, cycleKey) DO UPDATE SET
             savingsExcluded = excluded.savingsExcluded,
             updatedAt = datetime('now')`
        ).bind(owner, cycle.cycleKey, payload.savingsExcluded ? 1 : 0).run();
      }

      const currentState = await loadBalanceState(env.DB);
      const deltaCents = targetRes.cents - currentState.balanceCents;

      // Повторная сверка с тем же балансом не создаёт лишнюю запись
      if (deltaCents === 0) {
        const planner = await loadPlannerState(env.DB, refDate);
        return jsonResponse({
          ok: true,
          action: "balance_reconcile",
          status: "no_change",
          unchanged: true,
          deduplicated: false,
          delta: 0,
          balanceState: currentState,
          planner
        });
      }

      const deltaEur = Number((deltaCents / 100).toFixed(2));
      await env.DB.prepare(
        `INSERT OR IGNORE INTO balance_adjustments
         (userId, date, amount, deltaCents, targetBalanceCents, previousBalanceCents, cycleKey, externalId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        owner,
        refDate,
        deltaEur,
        deltaCents,
        targetRes.cents,
        currentState.balanceCents,
        cycle.cycleKey,
        extId
      ).run();

      const [balanceState, planner] = await Promise.all([
        loadBalanceState(env.DB),
        loadPlannerState(env.DB, refDate)
      ]);
      return jsonResponse({
        ok: true,
        action: "balance_reconcile",
        status: "reconciled",
        unchanged: false,
        deduplicated: false,
        delta: deltaEur,
        balanceState,
        planner
      });
    }

    // ACTION: balance_reconcile_undo (отмена последней корректировки баланса)
    if (action === "balance_reconcile_undo") {
      const owner = String(ALLOWED_OWNER_ID);
      const refDate = isValidIsoDate(payload?.date) ? payload.date.trim() : getTodayVilniusIso();
      const requestedId = payload.id !== undefined && payload.id !== null ? String(payload.id).trim() : "";

      const lastRow = await env.DB.prepare(
        `SELECT id, deltaCents, date FROM balance_adjustments WHERE userId = ? ORDER BY id DESC LIMIT 1`
      ).bind(owner).first();

      if (!lastRow) {
        return jsonResponse({ ok: false, error: "Нет корректировки баланса для отмены" }, 404);
      }
      if (requestedId && /^\d+$/.test(requestedId) && Number(requestedId) !== Number(lastRow.id)) {
        return jsonResponse({ ok: false, error: "Последняя корректировка уже была отменена или изменилась" }, 404);
      }

      const del = await env.DB.prepare(
        `DELETE FROM balance_adjustments WHERE id = ? AND userId = ?`
      ).bind(Number(lastRow.id), owner).run();

      if (Number(del?.meta?.changes || 0) !== 1) {
        return jsonResponse({ ok: false, error: "Корректировка не найдена" }, 404);
      }

      const [balanceState, planner] = await Promise.all([
        loadBalanceState(env.DB),
        loadPlannerState(env.DB, refDate)
      ]);
      return jsonResponse({
        ok: true,
        action: "balance_reconcile_undo",
        undoneId: Number(lastRow.id),
        undoneDelta: Number((Number(lastRow.deltaCents || 0) / 100).toFixed(2)),
        balanceState,
        planner
      });
    }

    // ACTION: bill_create
    if (action === "bill_create") {
      const v = validateBillPayload(payload.bill || payload);
      if (!v.ok) {
        return jsonResponse({ ok: false, error: v.error }, 400);
      }
      const owner = String(ALLOWED_OWNER_ID);
      const { name, amount, dayOfMonth, enabled } = v.data;
      const ins = await env.DB.prepare(
        `INSERT INTO recurring_bills (userId, name, amount, dayOfMonth, enabled, updatedAt)
         VALUES (?, ?, ?, ?, ?, datetime('now'))`
      ).bind(owner, name, amount, dayOfMonth, enabled ? 1 : 0).run();

      const planner = await loadPlannerState(env.DB, payload?.date || payload?.yearMonth);
      return jsonResponse({
        ok: true,
        action: "bill_create",
        id: String(ins.meta.last_row_id),
        planner
      });
    }

    // ACTION: bill_update
    if (action === "bill_update") {
      const rawId = payload.id !== undefined && payload.id !== null ? String(payload.id).trim() : "";
      if (!/^\d+$/.test(rawId)) {
        return jsonResponse({ ok: false, error: "Valid numeric bill id is required" }, 400);
      }
      const v = validateBillPayload(payload.bill || payload);
      if (!v.ok) {
        return jsonResponse({ ok: false, error: v.error }, 400);
      }
      const owner = String(ALLOWED_OWNER_ID);
      const { name, amount, dayOfMonth, enabled } = v.data;
      const upd = await env.DB.prepare(
        `UPDATE recurring_bills
         SET name = ?, amount = ?, dayOfMonth = ?, enabled = ?, updatedAt = datetime('now')
         WHERE id = ? AND userId = ?`
      ).bind(name, amount, dayOfMonth, enabled ? 1 : 0, Number(rawId), owner).run();

      if (Number(upd?.meta?.changes || 0) !== 1) {
        return jsonResponse({ ok: false, error: "Bill not found" }, 404);
      }

      const planner = await loadPlannerState(env.DB, payload?.date || payload?.yearMonth);
      return jsonResponse({
        ok: true,
        action: "bill_update",
        planner
      });
    }

    // ACTION: bill_delete
    if (action === "bill_delete") {
      const rawId = payload.id !== undefined && payload.id !== null ? String(payload.id).trim() : "";
      if (!/^\d+$/.test(rawId)) {
        return jsonResponse({ ok: false, error: "Valid numeric bill id is required" }, 400);
      }
      const billIdNum = Number(rawId);
      const owner = String(ALLOWED_OWNER_ID);
      const existing = await env.DB.prepare(
        `SELECT id FROM recurring_bills WHERE id = ? AND userId = ? LIMIT 1`
      ).bind(billIdNum, owner).first();

      if (!existing) {
        return jsonResponse({ ok: false, error: "Bill not found" }, 404);
      }

      await env.DB.batch([
        env.DB.prepare(`DELETE FROM bill_payments WHERE billId = ? AND userId = ?`).bind(billIdNum, owner),
        env.DB.prepare(`DELETE FROM recurring_bills WHERE id = ? AND userId = ?`).bind(billIdNum, owner)
      ]);

      const planner = await loadPlannerState(env.DB, payload?.date || payload?.yearMonth);
      return jsonResponse({
        ok: true,
        action: "bill_delete",
        planner
      });
    }

    // ACTION: bill_payment_set (только статус планирования, НЕ создаёт запись в transactions)
    if (action === "bill_payment_set") {
      const rawId = payload.billId !== undefined && payload.billId !== null ? String(payload.billId).trim() : "";
      if (!/^\d+$/.test(rawId)) {
        return jsonResponse({ ok: false, error: "Valid numeric billId is required" }, 400);
      }
      const billIdNum = Number(rawId);
      const ym = typeof payload.yearMonth === "string" ? payload.yearMonth.trim() : "";
      if (!isValidYearMonth(ym)) {
        return jsonResponse({ ok: false, error: "Invalid yearMonth: YYYY-MM required" }, 400);
      }
      if (typeof payload.paid !== "boolean") {
        return jsonResponse({ ok: false, error: "Invalid paid flag: boolean required" }, 400);
      }

      const owner = String(ALLOWED_OWNER_ID);
      const existing = await env.DB.prepare(
        `SELECT id FROM recurring_bills WHERE id = ? AND userId = ? LIMIT 1`
      ).bind(billIdNum, owner).first();

      if (!existing) {
        return jsonResponse({ ok: false, error: "Bill not found" }, 404);
      }

      if (payload.paid) {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO bill_payments (userId, billId, yearMonth) VALUES (?, ?, ?)`
        ).bind(owner, billIdNum, ym).run();
      } else {
        await env.DB.prepare(
          `DELETE FROM bill_payments WHERE userId = ? AND billId = ? AND yearMonth = ?`
        ).bind(owner, billIdNum, ym).run();
      }

      const planner = await loadPlannerState(env.DB, payload?.date || ym);
      return jsonResponse({
        ok: true,
        action: "bill_payment_set",
        planner
      });
    }

    // ACTION: create
    if (action === "create") {
      const tx = payload.transaction || payload;
      const v = validateAndNormalizeTx(tx);
      if (!v.ok) {
        return jsonResponse({ ok: false, error: v.error }, 400);
      }

      const { dateStr, txType, amount, catStr, descStr, passedExtId } = v.data;
      const extId = passedExtId || `tx-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

      // Идемпотентная вставка по уникальному externalId (защита от дублей при повторной отправке после потери ответа)
      const res = await env.DB.prepare(
        `INSERT OR IGNORE INTO transactions (date, type, amount, category, description, externalId, userId)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(dateStr, txType, amount, catStr, descStr, extId, String(ALLOWED_OWNER_ID)).run();

      const changes = Number(res?.meta?.changes || 0);
      if (changes === 0) {
        const existing = await env.DB.prepare(
          `SELECT id, date, type, amount, category, description, externalId, userId, createdAt
           FROM transactions
           WHERE externalId = ? AND (userId = ? OR userId IS NULL)
           LIMIT 1`
        ).bind(extId, String(ALLOWED_OWNER_ID)).first();

        if (existing) {
          return jsonResponse({
            ok: true,
            status: "duplicate_ignored",
            deduplicated: true,
            message: "Transaction already exists (idempotent retry)",
            item: {
              id: existing.id,
              externalId: String(existing.externalId || extId),
              date: String(existing.date || dateStr).slice(0, 10),
              type: existing.type === "income" ? "income" : "expense",
              amount: Number(Number(existing.amount || amount).toFixed(2)),
              category: existing.category || catStr,
              description: String(existing.description || descStr),
              userId: String(ALLOWED_OWNER_ID)
            }
          });
        }

        return jsonResponse({ ok: false, error: "Conflict: externalId already exists" }, 409);
      }

      const createdItem = {
        id: res.meta.last_row_id,
        externalId: extId,
        date: dateStr,
        type: txType,
        amount,
        category: catStr,
        description: descStr,
        userId: String(ALLOWED_OWNER_ID)
      };

      return jsonResponse({
        ok: true,
        status: "created",
        deduplicated: false,
        message: "Transaction saved",
        item: createdItem
      });
    }

    // ACTION: update
    if (action === "update") {
      const tx = payload.transaction || payload;
      const v = validateAndNormalizeTx(tx);
      if (!v.ok) {
        return jsonResponse({ ok: false, error: v.error }, 400);
      }

      const rawId = tx.id !== undefined && tx.id !== null ? String(tx.id).trim() : "";
      const rawExtId = v.data.passedExtId;
      if (!rawId && !rawExtId) {
        return jsonResponse({ ok: false, error: "Missing transaction id or externalId for update" }, 400);
      }

      let existing = null;
      if (/^\d+$/.test(rawId)) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE id = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(Number(rawId), String(ALLOWED_OWNER_ID)).first();
      }
      if (!existing && rawExtId) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE externalId = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(rawExtId, String(ALLOWED_OWNER_ID)).first();
      }
      if (!existing && rawId && !/^\d+$/.test(rawId)) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE externalId = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(rawId, String(ALLOWED_OWNER_ID)).first();
      }

      if (!existing) {
        return jsonResponse({ ok: false, error: "Transaction not found" }, 404);
      }

      const { dateStr, txType, amount, catStr, descStr } = v.data;
      const updRes = await env.DB.prepare(
        `UPDATE transactions
         SET date = ?, type = ?, amount = ?, category = ?, description = ?, updatedAt = datetime('now')
         WHERE id = ? AND (userId = ? OR userId IS NULL)`
      ).bind(dateStr, txType, amount, catStr, descStr, existing.id, String(ALLOWED_OWNER_ID)).run();

      const updatedChanges = Number(updRes?.meta?.changes || 0);
      if (updatedChanges !== 1) {
        return jsonResponse({ ok: false, error: "Transaction could not be updated" }, 404);
      }

      const updatedItem = {
        id: existing.id,
        externalId: String(existing.externalId || rawExtId || ""),
        date: dateStr,
        type: txType,
        amount,
        category: catStr,
        description: descStr,
        userId: String(ALLOWED_OWNER_ID)
      };

      return jsonResponse({
        ok: true,
        action: "update",
        status: "updated",
        message: "Transaction updated",
        item: updatedItem
      });
    }

    // ACTION: bulk_import
    if (action === "bulk_import") {
      const items = Array.isArray(payload.items) ? payload.items : (Array.isArray(payload.transactions) ? payload.transactions : []);
      if (items.length === 0) {
        return jsonResponse({ ok: false, error: "No items provided for bulk_import" }, 400);
      }

      const invalidRows = [];
      const preparedItems = [];
      let withoutExternalIdCount = 0;

      for (let i = 0; i < items.length; i++) {
        const tx = items[i];
        const v = validateAndNormalizeTx(tx);
        if (!v.ok) {
          invalidRows.push({ index: i, reason: `Row ${i + 1}: ${v.error}` });
          continue;
        }

        const { dateStr, txType, amount, catStr, descStr, passedExtId } = v.data;
        let extId = passedExtId;
        if (!extId) {
          // Без надёжного банковского ID не строим хэш из даты/суммы/описания, чтобы две одинаковые покупки не склеивались
          extId = `import-noid-${Date.now()}-${i}-${crypto.randomUUID().slice(0, 8)}`;
          withoutExternalIdCount++;
        }

        preparedItems.push({
          dateStr,
          txType,
          amount,
          catStr,
          descStr,
          extId
        });
      }

      if (invalidRows.length > 0) {
        return jsonResponse({
          ok: false,
          error: `Validation failed: ${invalidRows[0].reason}`,
          invalidCount: invalidRows.length,
          invalidRows: invalidRows.slice(0, 10)
        }, 400);
      }

      const statements = preparedItems.map((row) =>
        env.DB.prepare(
          `INSERT OR IGNORE INTO transactions (date, type, amount, category, description, externalId, userId)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(row.dateStr, row.txType, row.amount, row.catStr, row.descStr, row.extId, String(ALLOWED_OWNER_ID))
      );

      const batchResults = await env.DB.batch(statements);

      let insertedCount = 0;
      let skippedDuplicatesCount = 0;
      for (const r of batchResults) {
        const changes = Number(r?.meta?.changes || 0);
        if (changes > 0) {
          insertedCount += changes;
        } else {
          skippedDuplicatesCount++;
        }
      }

      return jsonResponse({
        ok: true,
        action: "bulk_import",
        totalCount: statements.length,
        insertedCount,
        skippedDuplicatesCount,
        withoutExternalIdCount
      });
    }

    // ACTION: delete
    if (action === "delete") {
      const rawId = payload.id !== undefined && payload.id !== null ? String(payload.id).trim() : "";
      const rawExtId = payload.externalId !== undefined && payload.externalId !== null ? String(payload.externalId).trim() : "";
      if (!rawId && !rawExtId) {
        return jsonResponse({ ok: false, error: "Missing id or externalId for delete action" }, 400);
      }

      let existing = null;
      if (/^\d+$/.test(rawId)) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE id = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(Number(rawId), String(ALLOWED_OWNER_ID)).first();
      }
      if (!existing && rawExtId) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE externalId = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(rawExtId, String(ALLOWED_OWNER_ID)).first();
      }
      if (!existing && rawId && !/^\d+$/.test(rawId)) {
        existing = await env.DB.prepare(
          `SELECT id, externalId FROM transactions WHERE externalId = ? AND (userId = ? OR userId IS NULL) LIMIT 1`
        ).bind(rawId, String(ALLOWED_OWNER_ID)).first();
      }

      if (!existing) {
        return jsonResponse({
          ok: false,
          action: "delete",
          deletedCount: 0,
          error: "Transaction not found or already deleted"
        }, 404);
      }

      const delRes = await env.DB.prepare(
        `DELETE FROM transactions WHERE id = ? AND (userId = ? OR userId IS NULL)`
      ).bind(existing.id, String(ALLOWED_OWNER_ID)).run();

      const deletedCount = Number(delRes?.meta?.changes || 0);
      if (deletedCount === 0) {
        return jsonResponse({
          ok: false,
          action: "delete",
          deletedCount: 0,
          error: "Transaction not found or already deleted"
        }, 404);
      }

      return jsonResponse({
        ok: true,
        action: "delete",
        deletedCount,
        deleted: { id: existing.id, externalId: String(existing.externalId || rawExtId || "") }
      });
    }

    return jsonResponse({ ok: false, error: `Unsupported action: ${action}` }, 400);
  }
};

export default worker;
