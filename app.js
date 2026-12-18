// Категории с цветовой палитрой и стартовыми месячными ориентирами (лимитами)
const CATEGORIES = {
  expense: [
    { name: "Продукты", icon: "🛒", color: "#10b981", defaultLimit: 220 },
    { name: "Кафе и доставка", icon: "☕", color: "#f59e0b", defaultLimit: 60 },
    { name: "Жильё", icon: "🏠", color: "#3b82f6", defaultLimit: 350 },
    { name: "Транспорт", icon: "🚌", color: "#6366f1", defaultLimit: 35 },
    { name: "Подписки", icon: "📱", color: "#8b5cf6", defaultLimit: 30 },
    { name: "Здоровье", icon: "💊", color: "#ec4899", defaultLimit: 50 },
    { name: "Развлечения", icon: "🎮", color: "#f43f5e", defaultLimit: 50 },
    { name: "Покупки", icon: "🛍️", color: "#14b8a6", defaultLimit: 80 },
    { name: "Образование", icon: "📚", color: "#0ea5e9", defaultLimit: 40 },
    { name: "Совместные расходы", icon: "🤝", color: "#eab308", defaultLimit: 100 },
    { name: "Прочее", icon: "📦", color: "#64748b", defaultLimit: 50 }
  ],
  income: [
    { name: "Зарплата", icon: "💶", color: "#10b981" },
    { name: "Подработка", icon: "⚡", color: "#34d399" },
    { name: "Дополнительный доход", icon: "📈", color: "#059669" },
    { name: "Подарки", icon: "🎁", color: "#a7f3d0" },
    { name: "Возврат средств", icon: "↩️", color: "#6ee7b7" },
    { name: "Прочее", icon: "✨", color: "#10b981" }
  ]
};

const LT_MERCHANT_RULES = [
  { keywords: ["lidl", "maxima", "iki", "rimi", "norfa", "silas", "šilas", "aibe", "aibė", "express market", "vynoteka", "barbora", "assorti"], type: "expense", category: "Продукты" },
  { keywords: ["wolt", "bolt food", "caffeine", "hesburger", "mcdonald", "kfc", "subway", "dodo", "grill london", "cancan", "cili", "чили", "talutti", "vero cafe", "huracan", "starbucks", "caif", "paul", "crustum"], type: "expense", category: "Кафе и доставка" },
  { keywords: ["bolt", "judu", "trafi", "trafik", "ltg link", "citybee", "spark", "uber", "autobus", "parkavim", "unipark", "stova", "viada", "circle k", "neste", "emsi", "baltic petroleum", "orlen"], type: "expense", category: "Транспорт" },
  { keywords: ["ignitis", "vilniaus vandenys", "telia", "bite", "bitė", "tele2", "cgates", "vieningoji saskaita", "energija", "nuoma", "komunal", "busto"], type: "expense", category: "Жильё" },
  { keywords: ["eurovaistine", "eurovaistinė", "camelia", "benu", "gintarine", "gintarinė", "apotheka", "kardiolita", "anteja", "antėja", "klinika", "odontolog", "vaistine"], type: "expense", category: "Здоровье" },
  { keywords: ["apple.com/bill", "spotify", "netflix", "youtube", "google", "openai", "chatgpt", "icloud", "playstation", "steam"], type: "expense", category: "Подписки" },
  { keywords: ["senukai", "ermitazas", "ermitažas", "depo", "ikea", "zara", "sinsay", "pepco", "pigu", "varle", "varlė", "kesko", "jysk", "h&m", "new yorker", "sportland", "about you", "zalando", "vinted", "topline", "topocentras"], type: "expense", category: "Покупки" },
  { keywords: ["forum cinemas", "multikino", "apollo", "bilietai", "kino", "event", "akropolis", "акрополис", "ozas", "panorama"], type: "expense", category: "Развлечения" },
  { keywords: ["darbo uzmokestis", "atlyginimas", "alga", "algos", "salary", "swedbank", "uab "], type: "income", category: "Зарплата" }
];

const STORAGE_KEY_TX = "finance_mini_app_demo_tx_v2";
const STORAGE_KEY_LIVE_TX = "finance_mini_app_live_tx_v1";
const STORAGE_KEY_API = "finance_mini_app_api_url_v1";
const STORAGE_KEY_SAVINGS = "finance_mini_app_savings_goal_v1";
const STORAGE_KEY_BILLS = "finance_mini_app_bills_v1";
const STORAGE_KEY_DEMO_ADJUSTMENTS = "finance_mini_app_demo_adjustments_v1";
const STORAGE_KEY_DEMO_CYCLE_SAVINGS = "finance_mini_app_demo_cycle_savings_v1";
const STORAGE_KEY_LIVE_PLANNER = "finance_mini_app_live_planner_v1";
const STORAGE_KEY_LIVE_BALANCE = "finance_mini_app_live_balance_v1";
const STORAGE_KEY_LIMITS = "finance_mini_app_cat_limits_v1";
const PAYDAY_DAY = 7;
const STORAGE_KEY_PRIVACY = "finance_mini_app_privacy_v1";
const STORAGE_KEY_LEARNED = "finance_mini_app_learned_merchants_v1";
const DEFAULT_API_URL = "https://pulse-api.dragonfantom2007.workers.dev";
const DEFAULT_N8N_TEST_WEBHOOK = DEFAULT_API_URL;
const WHATIF_THRESHOLDS = {
  GREEN_MAX_PCT: 0.25,
  YELLOW_MAX_PCT: 0.60,
  ORANGE_MAX_PCT: 1.00
};

function hasTelegramAuth() {
  return Boolean(window.Telegram?.WebApp?.initData && String(window.Telegram.WebApp.initData).trim().length > 0);
}

function getInitialDemoTransactions() {
  return [
    { id: "demo-1", date: "2026-11-01", type: "income", amount: 1150.0, category: "Зарплата", description: "Основная выплата", externalId: "SWED-INIT-1" },
    { id: "demo-2", date: "2026-11-01", type: "expense", amount: 320.0, category: "Жильё", description: "Аренда и коммунальные", externalId: "SWED-INIT-2" },
    { id: "demo-3", date: "2026-11-02", type: "expense", amount: 42.8, category: "Продукты", description: "Lidl — продукты", externalId: "SWED-INIT-3" },
    { id: "demo-4", date: "2026-11-02", type: "expense", amount: 28.0, category: "Совместные расходы", description: "Для дома (50% от €56.00)", externalId: "SWED-INIT-4" },
    { id: "demo-5", date: "2026-11-03", type: "expense", amount: 14.5, category: "Кафе и доставка", description: "Caffeine и перекус", externalId: "SWED-INIT-5" },
    { id: "demo-6", date: "2026-11-03", type: "expense", amount: 12.0, category: "Транспорт", description: "Проездной JUDU", externalId: "SWED-INIT-6" },
    { id: "demo-7", date: "2026-11-04", type: "income", amount: 85.0, category: "Подработка", description: "Дополнительная смена", externalId: "SWED-INIT-7" },
    { id: "demo-8", date: "2026-11-04", type: "expense", amount: 19.9, category: "Подписки", description: "Интернет и сервисы", externalId: "SWED-INIT-8" }
  ];
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function getTodayVilniusIso(nowDate = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Vilnius",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(nowDate).slice(0, 10);
  } catch {
    const y = nowDate.getFullYear();
    const m = pad2(nowDate.getMonth() + 1);
    const d = pad2(nowDate.getDate());
    return `${y}-${m}-${d}`;
  }
}

function getCurrentYearMonth(nowDate = new Date()) {
  return getTodayVilniusIso(nowDate).slice(0, 7);
}

function getTodayIsoLocal(nowDate = new Date()) {
  return getTodayVilniusIso(nowDate);
}

function getDaysInYearMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function getPayCycleInfo(refDateOrDate = new Date()) {
  const refIso = typeof refDateOrDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(refDateOrDate)
    ? refDateOrDate
    : getTodayVilniusIso(refDateOrDate instanceof Date ? refDateOrDate : new Date());
  const [y, m, d] = refIso.split("-").map(Number);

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
    today: refIso,
    cycleKey: cycleStart,
    cycleStart,
    cycleEnd,
    nextPayday,
    startYm,
    endYm,
    remainingDays
  };
}

function getBillCycleOccurrence(dayOfMonth, cycleInfo = getPayCycleInfo()) {
  const dayNum = Math.min(31, Math.max(1, parseInt(dayOfMonth, 10) || 1));
  if (dayNum >= PAYDAY_DAY) {
    const [sy, sm] = cycleInfo.startYm.split("-").map(Number);
    const effectiveDay = Math.min(dayNum, getDaysInYearMonth(sy, sm));
    return {
      dayOfMonth: dayNum,
      dueYearMonth: cycleInfo.startYm,
      dueDate: `${cycleInfo.startYm}-${pad2(effectiveDay)}`,
      effectiveDay,
      adjusted: effectiveDay !== dayNum
    };
  }
  const [ey, em] = cycleInfo.endYm.split("-").map(Number);
  const effectiveDay = Math.min(dayNum, getDaysInYearMonth(ey, em));
  return {
    dayOfMonth: dayNum,
    dueYearMonth: cycleInfo.endYm,
    dueDate: `${cycleInfo.endYm}-${pad2(effectiveDay)}`,
    effectiveDay,
    adjusted: effectiveDay !== dayNum
  };
}

const MONTH_NAMES_GEN_SHORT = [
  "янв.", "фев.", "мар.", "апр.", "мая", "июн.",
  "июл.", "авг.", "сен.", "окт.", "ноя.", "дек."
];

function formatShortDateRu(isoDate) {
  const parts = String(isoDate || "").slice(0, 10).split("-");
  if (parts.length !== 3) return String(isoDate || "");
  const d = parseInt(parts[2], 10);
  const mIdx = parseInt(parts[1], 10) - 1;
  return `${d} ${MONTH_NAMES_GEN_SHORT[mIdx] || parts[1]}`;
}

function pluralDaysRu(n) {
  const abs = Math.abs(Math.trunc(Number(n) || 0));
  const mod100 = abs % 100;
  const mod10 = abs % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${abs} дней`;
  if (mod10 === 1) return `${abs} день`;
  if (mod10 >= 2 && mod10 <= 4) return `${abs} дня`;
  return `${abs} дней`;
}

function parseSignedMoneyInput(raw) {
  const str = String(raw ?? "").trim().replace(/\s+/g, "").replace(/[−–]/g, "-");
  if (!str || !/^[+-]?\d+(?:[.,]\d+)?$/.test(str)) return null;
  const num = Number(str.replace(",", "."));
  if (!Number.isFinite(num) || Math.abs(num) > 100000000) return null;
  const cents = Math.round(num * 100);
  return { cents, value: Number((cents / 100).toFixed(2)) };
}

function formatCentsEUR(cents, signed = false) {
  const c = Math.trunc(Number(cents) || 0);
  const absStr = (Math.abs(c) / 100).toFixed(2);
  if (c < 0) return `−€${absStr}`;
  if (signed && c > 0) return `+€${absStr}`;
  return `€${absStr}`;
}

function parseBillDayNumber(bill) {
  if (bill && Number.isInteger(Number(bill.dayOfMonth)) && Number(bill.dayOfMonth) >= 1 && Number(bill.dayOfMonth) <= 31) {
    return Number(bill.dayOfMonth);
  }
  const m = String(bill?.day || "").match(/\d+/);
  const parsed = m ? parseInt(m[0], 10) : 1;
  return Math.min(31, Math.max(1, Number.isFinite(parsed) ? parsed : 1));
}

function getEffectiveBillDay(dayOfMonth, yearMonth = getCurrentYearMonth()) {
  const dayNum = Math.min(31, Math.max(1, parseInt(dayOfMonth, 10) || 1));
  const parts = String(yearMonth).split("-");
  const y = parseInt(parts[0], 10) || new Date().getFullYear();
  const m = parseInt(parts[1], 10) || (new Date().getMonth() + 1);
  const daysInMonth = getDaysInYearMonth(y, m);
  const effectiveDay = Math.min(dayNum, daysInMonth);
  return {
    dayOfMonth: dayNum,
    effectiveDay,
    adjusted: effectiveDay !== dayNum
  };
}

function formatBillDueLabel(dayOfMonth, yearMonth = getCurrentYearMonth()) {
  const info = getEffectiveBillDay(dayOfMonth, yearMonth);
  if (info.adjusted) {
    return `${info.effectiveDay} число (перенос с ${info.dayOfMonth}-го)`;
  }
  return `${info.effectiveDay} число`;
}

function isBillEnabled(bill) {
  return Boolean(bill && bill.enabled !== false);
}

function isBillPaidForMonth(bill, yearMonth = getCurrentYearMonth()) {
  return Boolean(bill && isBillEnabled(bill) && bill.paid === true && bill.paidMonth === yearMonth);
}

function isBillPaidForCycle(bill, cycleInfo = getPayCycleInfo()) {
  if (!bill || !isBillEnabled(bill)) return false;
  const occ = getBillCycleOccurrence(parseBillDayNumber(bill), cycleInfo);
  if (bill.paidMonths && typeof bill.paidMonths === "object") {
    return Boolean(bill.paidMonths[occ.dueYearMonth]);
  }
  return Boolean(bill.paid === true && bill.paidMonth === occ.dueYearMonth);
}

function normalizeBillsForCycle(bills, cycleInfo = getPayCycleInfo()) {
  if (!Array.isArray(bills)) return [];
  return bills.map((b, idx) => {
    const enabled = b?.enabled !== false;
    const dayOfMonth = parseBillDayNumber(b);
    const occ = getBillCycleOccurrence(dayOfMonth, cycleInfo);
    let isPaid = false;
    if (enabled) {
      if (b?.paidMonths && typeof b.paidMonths === "object") {
        isPaid = Boolean(b.paidMonths[occ.dueYearMonth]);
      } else {
        isPaid = Boolean(b && b.paid === true && b.paidMonth === occ.dueYearMonth);
      }
    }
    return {
      id: String(b?.id ?? `bill-${idx + 1}`),
      name: String(b?.name || "Счёт").trim(),
      amount: Math.round(Math.max(0, Number(b?.amount || 0)) * 100) / 100,
      dayOfMonth,
      enabled,
      dueYearMonth: occ.dueYearMonth,
      dueDate: occ.dueDate,
      effectiveDay: occ.effectiveDay,
      adjusted: occ.adjusted,
      paid: isPaid,
      paidMonth: isPaid ? occ.dueYearMonth : null,
      paidMonths: b?.paidMonths && typeof b.paidMonths === "object" ? { ...b.paidMonths } : (isPaid ? { [occ.dueYearMonth]: true } : {})
    };
  });
}

function normalizeBillsForMonth(bills, yearMonth = getCurrentYearMonth()) {
  if (!Array.isArray(bills)) return [];
  return bills.map((b, idx) => {
    const enabled = b?.enabled !== false;
    const paidThisMonth = Boolean(enabled && b && b.paid === true && b.paidMonth === yearMonth);
    const dayOfMonth = parseBillDayNumber(b);
    return {
      id: String(b?.id ?? `bill-${idx + 1}`),
      name: String(b?.name || "Счёт").trim(),
      amount: Math.round(Math.max(0, Number(b?.amount || 0)) * 100) / 100,
      dayOfMonth,
      enabled,
      paid: paidThisMonth,
      paidMonth: paidThisMonth ? yearMonth : null
    };
  });
}

function getDefaultMonthlyBills() {
  return [
    { id: "bill-1", name: "Аренда жилья (демо)", amount: 320.0, dayOfMonth: 1, enabled: true, paid: false, paidMonth: null },
    { id: "bill-2", name: "Интернет и связь Telia (демо)", amount: 19.9, dayOfMonth: 4, enabled: true, paid: false, paidMonth: null },
    { id: "bill-3", name: "Коммунальные Ignitis (демо)", amount: 44.5, dayOfMonth: 15, enabled: true, paid: false, paidMonth: null },
    { id: "bill-4", name: "Подписки (демо)", amount: 9.99, dayOfMonth: 20, enabled: true, paid: false, paidMonth: null }
  ];
}

function getDefaultPockets() {
  return [
    { name: "🛡️ Финансовый резерв (демо)", current: 650, target: 1500 },
    { name: "📱 Обновление техники (демо)", current: 240, target: 600 },
    { name: "🦷 Здоровье (демо)", current: 150, target: 300 }
  ];
}

function getSampleSwedbankCsv() {
  return [
    `"Sąskaitos Nr.";"Tipas";"Data";"Gavėjas";"Paaiškinimai";"Suma";"Valiuta";"D/K";"Dokumento Nr.";"Kodas"`,
    `"LT127300010123456789";"10";"2026-11-01";"";"Likutis pradžiai";"420.00";"EUR";"K";"";""`,
    `"LT127300010123456789";"20";"2026-11-02";"MAXIMA LT, UAB";"PIRKIMAS KORTELE 5167****1234 VILNIUS";"24.60";"EUR";"D";"RO2611020001";"P"`,
    `"LT127300010123456789";"20";"2026-11-02";"CAFFEINE LT";"PIRKIMAS KORTELE 5167****1234";"6.80";"EUR";"D";"RO2611020002";"P"`,
    `"LT127300010123456789";"20";"2026-11-03";"BOLT.EU/O/261103";"PIRKIMAS KORTELE";"8.40";"EUR";"D";"RO2611030003";"P"`,
    `"LT127300010123456789";"20";"2026-11-03";"EUROVAISTINE UAB";"PIRKIMAS KORTELE VILNIUS";"15.20";"EUR";"D";"RO2611030004";"P"`,
    `"LT127300010123456789";"20";"2026-11-04";"LIDL LIETUVA";"PIRKIMAS KORTELE VILNIUS";"31.90";"EUR";"D";"RO2611040005";"P"`,
    `"LT127300010123456789";"20";"2026-11-04";"APPLE.COM/BILL";"ITUNES.COM IRL";"9.99";"EUR";"D";"RO2611040006";"P"`,
    `"LT127300010123456789";"20";"2026-11-04";"IGNITIS UAB";"Už elektrą ir dujas";"44.50";"EUR";"D";"RO2611040007";"P"`,
    `"LT127300010123456789";"20";"2026-11-04";"Vardenis Pavardenis";"Возврат за общий ужин";"15.00";"EUR";"K";"RO2611040008";"P"`,
    `"LT127300010123456789";"82";"2026-11-04";"";"Likutis pabaigai";"293.61";"EUR";"K";"";""`
  ].join("\n");
}

const state = {
  transactions: [],
  bills: [],
  catLimits: {},
  learnedMerchants: {},
  period: "month",
  customFrom: "",
  customTo: "",
  formType: "expense",
  selectedCategory: CATEGORIES.expense[0].name,
  splitRatio: 1,
  editingTxId: null,
  editingBillId: null,
  historyTypeFilter: "all",
  historyCategoryFilter: "all",
  historySearchQuery: "",
  selectedTxId: null,
  focusedDonutCategory: null,
  privacyMasked: localStorage.getItem(STORAGE_KEY_PRIVACY) === "1",
  savingsGoal: 0,
  savingsExcludedForCycle: false,
  plannerConfigured: false,
  serverBalanceState: null,
  demoAdjustments: [],
  demoCycleSavingsExcluded: {},
  parsedBankTx: [],
  syncState: "demo",
  lastSyncAt: null,
  lastSyncError: "",
  showingCachedCopy: false,
  mutationInFlight: false,
  pendingFormExternalId: null,
  pendingSmartExternalId: null,
  pendingSmartInputKey: "",
  pendingDupExternalId: null,
  pendingRefundExternalId: null,
  pendingReconcileExternalId: null,
  lastRenderedVilniusDate: getTodayVilniusIso(),
  lastHomeMetrics: null,
  apiUrl: (() => {
    const saved = localStorage.getItem(STORAGE_KEY_API);
    if (saved && (saved.includes("/webhook-test/finance-mini-app-test") || saved.includes("glockxjl.app.n8n.cloud"))) {
      localStorage.setItem(STORAGE_KEY_API, DEFAULT_API_URL);
      return hasTelegramAuth() ? DEFAULT_API_URL : "";
    }
    if (saved !== null) return saved;
    return hasTelegramAuth() ? DEFAULT_API_URL : "";
  })()
};

// Haptic Feedback Telegram
function triggerHaptic(type = "light") {
  try {
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred(type);
    }
  } catch {
    // ignore outside Telegram
  }
}

const SHEET_IDS = [
  "txFormModal",
  "bankModal",
  "goalsModal",
  "billsModal",
  "sharedModal",
  "txDetailModal",
  "settingsModal",
  "reconcileModal",
  "whatIfModal"
];

function getAnyOpenSheetId() {
  return SHEET_IDS.find((id) => {
    const el = document.getElementById(id);
    return el && !el.classList.contains("hidden");
  });
}

function closeAllSheets() {
  SHEET_IDS.forEach((id) => {
    document.getElementById(id)?.classList.add("hidden");
  });
  syncTelegramBackButton();
}

function syncTelegramBackButton() {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;
    if (getAnyOpenSheetId()) {
      tg.BackButton.show();
    } else {
      tg.BackButton.hide();
    }
  } catch {
    // ignore outside Telegram
  }
}

function initTelegramWebApp() {
  const tg = window.Telegram?.WebApp;
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    if (typeof tg.disableVerticalSwipes === "function") {
      tg.disableVerticalSwipes();
    }
    if (typeof tg.setHeaderColor === "function") {
      tg.setHeaderColor("#f2f1ed");
    }
    if (typeof tg.setBackgroundColor === "function") {
      tg.setBackgroundColor("#f2f1ed");
    }
    if (tg.BackButton && typeof tg.BackButton.onClick === "function") {
      tg.BackButton.onClick(() => {
        const openId = getAnyOpenSheetId();
        if (openId) {
          triggerHaptic("light");
          document.getElementById(openId)?.classList.add("hidden");
          syncTelegramBackButton();
        }
      });
    }
    // Автоматический отслеживатель открытия/закрытия шторок для BackButton
    const observer = new MutationObserver(() => {
      const whatIfEl = document.getElementById("whatIfModal");
      if (whatIfEl && whatIfEl.classList.contains("hidden")) {
        resetWhatIfTempState();
      }
      syncTelegramBackButton();
    });
    SHEET_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    });
  } catch {
    // ignore
  }
}

function askNativeConfirm(message, onConfirm) {
  const tg = window.Telegram?.WebApp;
  if (tg && typeof tg.showConfirm === "function" && tg.initData) {
    tg.showConfirm(message, (ok) => {
      if (ok) onConfirm();
    });
  } else if (window.confirm(message)) {
    onConfirm();
  }
}

function syncSettingsToCloudStorage() {
  try {
    const cloud = window.Telegram?.WebApp?.CloudStorage;
    if (!cloud || typeof cloud.setItem !== "function") return;
    const payload = JSON.stringify({
      savingsGoal: state.savingsGoal,
      catLimits: state.catLimits,
      learnedMerchants: state.learnedMerchants
    });
    cloud.setItem("pulse_settings_v1", payload);
  } catch {
    // ignore
  }
}

function loadActiveModeTransactions() {
  if (state.apiUrl) {
    // В режиме LIVE (API) никогда не подставляем демо-операции как реальные данные
    if (!hasTelegramAuth()) {
      state.transactions = [];
      state.showingCachedCopy = false;
      state.syncState = "auth_required";
      return;
    }
    const rawLiveTx = localStorage.getItem(STORAGE_KEY_LIVE_TX);
    try {
      state.transactions = rawLiveTx ? JSON.parse(rawLiveTx) : [];
    } catch {
      state.transactions = [];
    }
    state.showingCachedCopy = state.transactions.length > 0;
    state.syncState = "connecting";
    return;
  }

  state.showingCachedCopy = false;
  state.syncState = "demo";
  const rawTx = localStorage.getItem(STORAGE_KEY_TX);
  try {
    state.transactions = rawTx ? JSON.parse(rawTx) : getInitialDemoTransactions();
  } catch {
    state.transactions = getInitialDemoTransactions();
  }
}

function saveDemoAdjustments() {
  localStorage.setItem(STORAGE_KEY_DEMO_ADJUSTMENTS, JSON.stringify(state.demoAdjustments || []));
}

function saveDemoCycleSavings() {
  localStorage.setItem(STORAGE_KEY_DEMO_CYCLE_SAVINGS, JSON.stringify(state.demoCycleSavingsExcluded || {}));
}

function loadActiveModeBalanceState() {
  if (state.apiUrl) {
    if (!hasTelegramAuth()) {
      state.serverBalanceState = null;
      return;
    }
    const rawLiveBal = localStorage.getItem(STORAGE_KEY_LIVE_BALANCE);
    if (rawLiveBal) {
      try {
        const parsed = JSON.parse(rawLiveBal);
        if (parsed && typeof parsed === "object" && Number.isFinite(Number(parsed.balanceCents))) {
          state.serverBalanceState = parsed;
          return;
        }
      } catch {}
    }
    state.serverBalanceState = null;
    return;
  }

  state.serverBalanceState = null;
  const rawDemoAdj = localStorage.getItem(STORAGE_KEY_DEMO_ADJUSTMENTS);
  try {
    const parsed = rawDemoAdj ? JSON.parse(rawDemoAdj) : [];
    state.demoAdjustments = Array.isArray(parsed) ? parsed : [];
  } catch {
    state.demoAdjustments = [];
  }
}

function applyServerBalanceState(balanceState) {
  if (!balanceState || typeof balanceState !== "object") return;
  if (!Number.isFinite(Number(balanceState.balanceCents))) return;
  state.serverBalanceState = { ...balanceState };
  if (state.apiUrl && hasTelegramAuth()) {
    localStorage.setItem(STORAGE_KEY_LIVE_BALANCE, JSON.stringify(state.serverBalanceState));
  }
}

function loadActiveModePlanner() {
  const cycle = getPayCycleInfo();
  if (state.apiUrl) {
    // В LIVE никогда не переносим демо-счета и демо-копилку (€200) из локального DEMO хранилища
    if (!hasTelegramAuth()) {
      state.bills = [];
      state.savingsGoal = 0;
      state.savingsExcludedForCycle = false;
      state.plannerConfigured = false;
      return;
    }
    const rawLivePlanner = localStorage.getItem(STORAGE_KEY_LIVE_PLANNER);
    if (rawLivePlanner) {
      try {
        const parsed = JSON.parse(rawLivePlanner);
        state.savingsGoal = Math.max(0, Number(parsed?.monthlySavingsGoal || 0));
        state.plannerConfigured = Boolean(parsed?.configured);
        state.savingsExcludedForCycle = parsed?.cycleKey === cycle.cycleKey
          ? Boolean(parsed?.savingsExcludedForCycle)
          : false;
        state.bills = normalizeBillsForCycle(Array.isArray(parsed?.bills) ? parsed.bills : [], cycle);
        return;
      } catch {}
    }
    state.bills = [];
    state.savingsGoal = 0;
    state.savingsExcludedForCycle = false;
    state.plannerConfigured = false;
    return;
  }

  // DEMO режим: автономное локальное хранилище
  const rawSavings = localStorage.getItem(STORAGE_KEY_SAVINGS);
  state.savingsGoal = rawSavings !== null ? Math.max(0, Number(rawSavings) || 0) : 200;
  const rawCycleSav = localStorage.getItem(STORAGE_KEY_DEMO_CYCLE_SAVINGS);
  try {
    const parsedSav = rawCycleSav ? JSON.parse(rawCycleSav) : {};
    state.demoCycleSavingsExcluded = parsedSav && typeof parsedSav === "object" ? parsedSav : {};
  } catch {
    state.demoCycleSavingsExcluded = {};
  }
  state.savingsExcludedForCycle = Boolean(state.demoCycleSavingsExcluded[cycle.cycleKey]);

  const rawBills = localStorage.getItem(STORAGE_KEY_BILLS);
  try {
    const parsedBills = rawBills ? JSON.parse(rawBills) : getDefaultMonthlyBills();
    state.bills = normalizeBillsForCycle(parsedBills, cycle);
  } catch {
    state.bills = normalizeBillsForCycle(getDefaultMonthlyBills(), cycle);
  }
  state.plannerConfigured = true;
}

function applyServerPlanner(planner, refDateIso = getTodayVilniusIso()) {
  if (!planner || typeof planner !== "object") return;
  const cycle = planner.cycle && planner.cycle.cycleKey ? planner.cycle : getPayCycleInfo(refDateIso);
  const goalVal = Math.max(0, Math.round(Number(planner.monthlySavingsGoal || 0) * 100) / 100);
  const billsList = normalizeBillsForCycle(Array.isArray(planner.bills) ? planner.bills : [], cycle);
  state.savingsGoal = goalVal;
  state.bills = billsList;
  state.plannerConfigured = Boolean(planner.configured);
  state.savingsExcludedForCycle = Boolean(planner.savingsExcludedForCycle);
  if (state.apiUrl && hasTelegramAuth()) {
    localStorage.setItem(
      STORAGE_KEY_LIVE_PLANNER,
      JSON.stringify({
        yearMonth: cycle.today.slice(0, 7),
        cycleKey: cycle.cycleKey,
        configured: state.plannerConfigured,
        monthlySavingsGoal: state.savingsGoal,
        savingsExcludedForCycle: state.savingsExcludedForCycle,
        bills: state.bills
      })
    );
  }
}

function loadAllState() {
  loadActiveModeTransactions();
  loadActiveModeBalanceState();
  loadActiveModePlanner();

  const rawLimits = localStorage.getItem(STORAGE_KEY_LIMITS);
  const defaultLimits = {};
  CATEGORIES.expense.forEach((c) => (defaultLimits[c.name] = c.defaultLimit));
  try {
    state.catLimits = rawLimits ? { ...defaultLimits, ...JSON.parse(rawLimits) } : defaultLimits;
  } catch {
    state.catLimits = defaultLimits;
  }

  const rawLearned = localStorage.getItem(STORAGE_KEY_LEARNED);
  try {
    state.learnedMerchants = rawLearned ? JSON.parse(rawLearned) : {};
  } catch {
    state.learnedMerchants = {};
  }

  document.body.classList.toggle("privacy-masked", state.privacyMasked);
}

function saveTransactions() {
  if (state.apiUrl) {
    if (hasTelegramAuth()) {
      localStorage.setItem(STORAGE_KEY_LIVE_TX, JSON.stringify(state.transactions));
    }
    return;
  }
  localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(state.transactions));
}

function saveBills() {
  if (state.apiUrl) return;
  localStorage.setItem(STORAGE_KEY_BILLS, JSON.stringify(state.bills));
}

function saveCatLimits() {
  localStorage.setItem(STORAGE_KEY_LIMITS, JSON.stringify(state.catLimits));
  syncSettingsToCloudStorage();
}

function saveLearnedMerchants() {
  localStorage.setItem(STORAGE_KEY_LEARNED, JSON.stringify(state.learnedMerchants));
  syncSettingsToCloudStorage();
}

function learnMerchantCategory(description, category) {
  if (!description || !category) return;
  const cleaned = String(description)
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[0-9€$.,+%—\-]/g, " ")
    .trim();
  const firstWord = cleaned.split(/\s+/).filter((w) => w.length >= 3)[0];
  if (!firstWord || firstWord === "общий" || firstWord === "чек" || firstWord === "swedbank") return;
  state.learnedMerchants[firstWord] = category;
  saveLearnedMerchants();
}

// Всплывающее уведомление Toast
let appToastTimer = null;
function showToast(message) {
  const el = document.getElementById("appToast");
  if (!el || !message) return;
  el.textContent = message;
  el.classList.add("visible");
  clearTimeout(appToastTimer);
  appToastTimer = setTimeout(() => {
    el.classList.remove("visible");
  }, 2600);
}

// Нормализация массива транзакций из любого формата ответа API
function normalizeApiTransactions(data) {
  if (!data) return [];
  let rawList = [];
  if (Array.isArray(data)) {
    if (data.length === 1 && Array.isArray(data[0]?.transactions)) {
      rawList = data[0].transactions;
    } else if (data.length === 1 && Array.isArray(data[0]?.data)) {
      rawList = data[0].data;
    } else {
      rawList = data;
    }
  } else if (Array.isArray(data.transactions)) {
    rawList = data.transactions;
  } else if (Array.isArray(data.rows)) {
    rawList = data.rows;
  } else if (Array.isArray(data.data)) {
    rawList = data.data;
  }

  return rawList
    .filter((r) => r && (r.amount !== undefined || r.description !== undefined))
    .map((r, idx) => {
      const amt = Math.abs(Number(String(r.amount ?? 0).replace(",", ".")) || 0);
      const txType = String(r.type || "expense").toLowerCase() === "income" ? "income" : "expense";
      const rawCat = String(r.category || "").trim();
      const cat = rawCat === "Разное" || rawCat === "Другое" ? "Прочее" : (rawCat || "Прочее");
      const dateStr = String(r.date || r.createdAt || getTodayIsoLocal()).slice(0, 10);
      const extId = String(r.externalId || r.id || `api-${dateStr}-${idx}`);
      return {
        id: String(r.id || extId),
        externalId: extId,
        date: dateStr,
        type: txType,
        amount: Math.round(amt * 100) / 100,
        category: cat,
        description: String(r.description || cat)
      };
    });
}

function formatSyncTime(dateObj = new Date()) {
  const hh = String(dateObj.getHours()).padStart(2, "0");
  const mm = String(dateObj.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function markSyncConnecting() {
  if (!state.apiUrl) {
    state.syncState = "demo";
  } else if (!hasTelegramAuth()) {
    state.syncState = "auth_required";
  } else {
    state.syncState = "connecting";
  }
  updateModeBadge();
}

function markSyncSuccess() {
  state.syncState = "synced";
  state.lastSyncAt = formatSyncTime(new Date());
  state.lastSyncError = "";
  state.showingCachedCopy = false;
  updateModeBadge();
}

function markSyncFailure(errorMsg = "") {
  if (!state.apiUrl) {
    state.syncState = "demo";
    state.showingCachedCopy = false;
  } else if (!hasTelegramAuth()) {
    state.syncState = "auth_required";
    state.showingCachedCopy = false;
  } else {
    state.syncState = "offline_cache";
    state.showingCachedCopy = state.transactions.length > 0;
  }
  state.lastSyncError = String(errorMsg || "");
  updateModeBadge();
}

// Клиент для связи с облачным API Cloudflare Worker + D1 (отправляет только подписанный X-Telegram-Init-Data)
async function apiCallN8n(action, payload = {}, options = {}) {
  if (!state.apiUrl) {
    return options.returnError ? { ok: false, error: "Включён режим DEMO" } : null;
  }
  if (!hasTelegramAuth()) {
    markSyncFailure("Нужен вход через Telegram");
    return options.returnError ? { ok: false, error: "Нужен вход через Telegram" } : null;
  }
  try {
    const initData = window.Telegram?.WebApp?.initData || "";
    const wrappedPayload = (action === "create" || action === "update") && !payload.transaction
      ? { transaction: payload, ...payload }
      : payload;
    const response = await fetch(state.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Telegram-Init-Data": initData
      },
      body: JSON.stringify({
        action,
        initData,
        payload: wrappedPayload
      })
    });
    let jsonBody = null;
    try {
      jsonBody = await response.json();
    } catch {
      jsonBody = null;
    }
    if (!response.ok || !jsonBody || jsonBody.ok === false) {
      const errText = jsonBody?.error || `Ошибка сервера (HTTP ${response.status})`;
      if (options.returnError) {
        return { ok: false, status: response.status, error: errText };
      }
      return null;
    }
    return jsonBody;
  } catch (err) {
    return options.returnError ? { ok: false, error: err?.message || "Нет связи с сервером" } : null;
  }
}

async function syncTransactionsFromServer() {
  if (!state.apiUrl) {
    state.syncState = "demo";
    updateModeBadge();
    return { ok: true, mode: "demo" };
  }
  if (!hasTelegramAuth()) {
    state.transactions = [];
    state.bills = [];
    state.savingsGoal = 0;
    state.savingsExcludedForCycle = false;
    state.plannerConfigured = false;
    state.serverBalanceState = null;
    markSyncFailure("Нужен вход через Telegram");
    renderAll();
    return { ok: false, error: "Нужен вход через Telegram" };
  }
  markSyncConnecting();
  const todayIso = getTodayVilniusIso();
  const res = await apiCallN8n("list", { date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
  if (res && res.ok) {
    state.transactions = normalizeApiTransactions(res);
    saveTransactions();
    if (res.balanceState) {
      applyServerBalanceState(res.balanceState);
    }
    if (res.planner) {
      applyServerPlanner(res.planner, todayIso);
    }
    markSyncSuccess();
    renderAll();
    return { ok: true, count: Number(res.balanceState?.txCount ?? state.transactions.length) };
  }
  markSyncFailure(res?.error || "Нет связи с сервером");
  renderAll();
  return { ok: false, error: res?.error || "Нет связи с сервером" };
}

function generateAttemptExternalId(prefix = "APP") {
  const rand = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

async function executeServerCreate(txData) {
  if (!state.apiUrl) {
    const demoTx = {
      ...txData,
      id: txData.id || `demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      externalId: txData.externalId || generateAttemptExternalId("DEMO")
    };
    state.transactions.unshift(demoTx);
    saveTransactions();
    renderAll();
    return { ok: true, mode: "demo", item: demoTx };
  }

  if (!hasTelegramAuth()) {
    markSyncFailure("Нужен вход через Telegram");
    return { ok: false, error: "В режиме LIVE нужен вход через Telegram (или переключи на DEMO)" };
  }

  const res = await apiCallN8n("create", txData, { returnError: true });
  if (!res || !res.ok) {
    markSyncFailure(res?.error);
    return { ok: false, error: res?.error || "Нет связи с сервером — операция не сохранена в D1" };
  }

  const todayIso = getTodayVilniusIso();
  const listRes = await apiCallN8n("list", { date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
  if (listRes && listRes.ok) {
    state.transactions = normalizeApiTransactions(listRes);
    if (listRes.balanceState) applyServerBalanceState(listRes.balanceState);
    if (listRes.planner) applyServerPlanner(listRes.planner, todayIso);
  } else if (res.item) {
    const norm = normalizeApiTransactions([res.item])[0];
    if (norm) {
      state.transactions = [
        norm,
        ...state.transactions.filter((t) => t.externalId !== norm.externalId && String(t.id) !== String(norm.id))
      ];
    }
  }
  saveTransactions();
  markSyncSuccess();
  renderAll();
  return { ok: true, mode: "live", item: res.item, deduplicated: Boolean(res.deduplicated) };
}

async function executeServerUpdate(txData) {
  if (!state.apiUrl) {
    const idx = state.transactions.findIndex((t) => String(t.id) === String(txData.id));
    if (idx < 0) return { ok: false, error: "Операция не найдена" };
    state.transactions[idx] = { ...state.transactions[idx], ...txData };
    saveTransactions();
    renderAll();
    return { ok: true, mode: "demo", item: state.transactions[idx] };
  }

  if (!hasTelegramAuth()) {
    markSyncFailure("Нужен вход через Telegram");
    return { ok: false, error: "В режиме LIVE нужен вход через Telegram (или переключи на DEMO)" };
  }

  const res = await apiCallN8n("update", txData, { returnError: true });
  if (!res || !res.ok) {
    markSyncFailure(res?.error);
    return { ok: false, error: res?.error || "Не удалось сохранить изменения в D1" };
  }

  const todayIso = getTodayVilniusIso();
  const listRes = await apiCallN8n("list", { date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
  if (listRes && listRes.ok) {
    state.transactions = normalizeApiTransactions(listRes);
    if (listRes.balanceState) applyServerBalanceState(listRes.balanceState);
    if (listRes.planner) applyServerPlanner(listRes.planner, todayIso);
  } else if (res.item) {
    const norm = normalizeApiTransactions([res.item])[0];
    if (norm) {
      state.transactions = state.transactions.map((t) =>
        String(t.id) === String(norm.id) || (norm.externalId && t.externalId === norm.externalId) ? norm : t
      );
    }
  }
  saveTransactions();
  markSyncSuccess();
  renderAll();
  return { ok: true, mode: "live", item: res.item };
}

async function executeServerDelete(targetId) {
  const tx = state.transactions.find(
    (t) => String(t.id) === String(targetId) || (t.externalId && t.externalId === String(targetId))
  );
  if (!tx) {
    return { ok: false, error: "Операция уже отсутствует в списке" };
  }

  if (!state.apiUrl) {
    state.transactions = state.transactions.filter((t) => t !== tx);
    saveTransactions();
    renderAll();
    return { ok: true, mode: "demo" };
  }

  if (!hasTelegramAuth()) {
    markSyncFailure("Нужен вход через Telegram");
    return { ok: false, error: "В режиме LIVE нужен вход через Telegram" };
  }

  const res = await apiCallN8n("delete", { id: tx.id, externalId: tx.externalId }, { returnError: true });
  if (!res || !res.ok) {
    markSyncFailure(res?.error);
    return { ok: false, error: res?.error || "Сервер не подтвердил удаление операции" };
  }

  const todayIso = getTodayVilniusIso();
  const listRes = await apiCallN8n("list", { date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
  if (listRes && listRes.ok) {
    state.transactions = normalizeApiTransactions(listRes);
    if (listRes.balanceState) applyServerBalanceState(listRes.balanceState);
    if (listRes.planner) applyServerPlanner(listRes.planner, todayIso);
  } else {
    state.transactions = state.transactions.filter((t) => t !== tx);
  }
  saveTransactions();
  markSyncSuccess();
  renderAll();
  return { ok: true, mode: "live" };
}

function formatEUR(value) {
  const num = Number(value) || 0;
  return "€" + num.toFixed(2);
}

function getCategoryMeta(type, categoryName) {
  const list = CATEGORIES[type] || [];
  const norm = String(categoryName || "").trim().toLowerCase();
  if (norm === "разное" || norm === "другое") {
    return { name: "Прочее", icon: "📦", color: "#64748b", defaultLimit: 50 };
  }
  const found = list.find((c) => c.name.toLowerCase() === norm);
  return found || { icon: type === "income" ? "💶" : "📦", color: "#64748b", defaultLimit: 50 };
}

function autoDetectLtCategory(merchant, details, isCredit) {
  const combined = `${merchant || ""} ${details || ""}`.toLowerCase();
  if (isCredit) {
    if (combined.includes("возврат") || combined.includes("grazin") || combined.includes("refund")) return "Возврат средств";
    if (combined.includes("darbo") || combined.includes("atlyginim") || combined.includes("salary") || combined.includes("uab") || combined.includes("зарплат") || combined.includes("аванс")) return "Зарплата";
    if (combined.includes("подработ") || combined.includes("смен") || combined.includes("бонус")) return "Подработка";
    return "Дополнительный доход";
  }

  // 1. Сначала проверяем выученный персональный словарь пользователя
  for (const [learnedKey, learnedCat] of Object.entries(state.learnedMerchants || {})) {
    if (learnedKey && combined.includes(learnedKey.toLowerCase())) {
      return learnedCat;
    }
  }

  // 2. Русские быстрые ключевые слова (для умной строки ввода)
  const ruQuickRules = [
    { kw: ["лидл", "максима", "ики", "рими", "продукт", "хлеб", "молок", "мясо", "рынок"], cat: "Продукты" },
    { kw: ["кофе", "кафе", "обед", "ужин", "шаурм", "пицц", "бургер", "суши", "волт", "доставк"], cat: "Кафе и доставка" },
    { kw: ["болт", "такси", "автобус", "проезд", "бензин", "парковк"], cat: "Транспорт" },
    { kw: ["аренд", "коммунал", "кварт", "свет", "вода", "интернет"], cat: "Жильё" },
    { kw: ["аптек", "врач", "таблет", "зуб", "стоматол", "зал", "спорт"], cat: "Здоровье" },
    { kw: ["подписк", "спотифай", "нетфликс", "эпл", "связь"], cat: "Подписки" },
    { kw: ["кино", "бар", "игры", "тусовк", "концерт"], cat: "Развлечения" },
    { kw: ["одежд", "обувь", "икеа", "дом", "кроссовк", "куртк"], cat: "Покупки" }
  ];
  for (const rule of ruQuickRules) {
    if (rule.kw.some((k) => combined.includes(k))) return rule.cat;
  }

  // 3. Литовский словарь магазинов Swedbank
  for (const rule of LT_MERCHANT_RULES) {
    if (
      rule.type === "expense" &&
      rule.keywords.some((kw) => {
        if (kw.length <= 3) {
          return new RegExp(`(^|[^a-zа-яё0-9])${kw}([^a-zа-яё0-9]|$)`, "i").test(combined);
        }
        return combined.includes(kw);
      })
    ) {
      return rule.category;
    }
  }
  return "Прочее";
}

// Умный парсер свободной строки (по мотивам actual-budget-telegram-bot)
function parseSmartQuickInput(rawText) {
  const text = String(rawText || "").trim();
  if (!text) return null;

  // Проверяем признак дохода (+ в начале или слова доход/зарплата/аванс/возврат)
  const isExplicitIncome =
    text.startsWith("+") ||
    /(зарплат|аванс|подработк|возврат|доход|подарок)/i.test(text);

  // Проверяем сплит 50/50 или 50%
  const isSplitHalf = /(50\/50|50%|пополам|сплит)/i.test(text);

  // Ищем сумму (число с точкой или запятой, не привязанное к 50%)
  const cleanedForAmount = text.replace(/50\/50|50%/gi, " ");
  const amountMatch = cleanedForAmount.match(/[+-]?\d+(?:[.,]\d{1,2})?/);
  if (!amountMatch) return null;

  const rawNum = Math.abs(Number(amountMatch[0].replace(",", ".")));
  if (!Number.isFinite(rawNum) || rawNum <= 0) return null;

  // Убираем найденную сумму и маркеры сплита из описания
  let desc = text
    .replace(amountMatch[0], " ")
    .replace(/(50\/50|50%|пополам|сплит)/gi, " ")
    .replace(/^[+\-—•\s]+|[+\-—•\s]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  const type = isExplicitIncome ? "income" : "expense";
  let category = isSplitHalf && type === "expense"
    ? "Совместные расходы"
    : autoDetectLtCategory(desc, "", type === "income");

  const finalAmount = isSplitHalf && type === "expense"
    ? Math.round(rawNum * 0.5 * 100) / 100
    : Math.round(rawNum * 100) / 100;

  if (!desc) desc = category;
  if (isSplitHalf && type === "expense" && !desc.includes("от €")) {
    desc = `${desc} (50% от €${rawNum.toFixed(2)})`;
  }

  return {
    type,
    rawAmount: rawNum,
    amount: finalAmount,
    isSplitHalf,
    category,
    description: desc,
    date: getTodayVilniusIso()
  };
}

const MONTH_NAMES_NOM = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

function getMonthTitleRu(nowDate = new Date()) {
  const iso = typeof nowDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(nowDate)
    ? nowDate
    : getTodayVilniusIso(nowDate instanceof Date ? nowDate : new Date());
  const [y, m] = iso.split("-").map(Number);
  return `${MONTH_NAMES_NOM[(m || 1) - 1]} ${y}`;
}

function filterByPeriod(transactions, period = state.period, customFrom = state.customFrom, customTo = state.customTo, nowDate = new Date()) {
  const todayStr = typeof nowDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(nowDate)
    ? nowDate
    : getTodayVilniusIso(nowDate instanceof Date ? nowDate : new Date());
  const currentYm = todayStr.slice(0, 7);

  return transactions.filter((tx) => {
    const txDateStr = String(tx.date).slice(0, 10);
    if (period === "all") return true;
    if (period === "month") return txDateStr.slice(0, 7) === currentYm;
    if (period === "week") {
      const txTime = new Date(txDateStr + "T00:00:00Z").getTime();
      const nowTime = new Date(todayStr + "T00:00:00Z").getTime();
      const diffDays = (nowTime - txTime) / 86400000;
      return diffDays >= 0 && diffDays <= 7;
    }
    if (period === "custom") {
      if (customFrom && txDateStr < customFrom) return false;
      if (customTo && txDateStr > customTo) return false;
      return true;
    }
    return true;
  });
}

function computeFinancialMetrics(
  allTransactions,
  bills,
  savingsGoal,
  period = state.period,
  customFrom = state.customFrom,
  customTo = state.customTo,
  nowDate = new Date(),
  options = {}
) {
  const cycle = getPayCycleInfo(nowDate);
  const currentYm = cycle.today.slice(0, 7);
  const [cy, cm] = currentYm.split("-").map(Number);
  const daysInMonth = getDaysInYearMonth(cy, cm);
  const remainingDays = cycle.remainingDays;

  let loadedIncomeCents = 0;
  let loadedExpenseCents = 0;
  let monthIncomeCents = 0;
  let monthExpenseCents = 0;
  let allSharedExpenseCents = 0;
  let allPartnerRefundsCents = 0;

  for (const tx of allTransactions) {
    const amtCents = Math.round((Number(tx.amount) || 0) * 100);
    const isInc = tx.type === "income";
    if (isInc) {
      loadedIncomeCents += amtCents;
      if (tx.category === "Возврат средств") allPartnerRefundsCents += amtCents;
    } else {
      loadedExpenseCents += amtCents;
      if (tx.category === "Совместные расходы") allSharedExpenseCents += amtCents;
    }
    if (String(tx.date).slice(0, 7) === currentYm) {
      if (isInc) monthIncomeCents += amtCents;
      else monthExpenseCents += amtCents;
    }
  }

  // Периодная аналитика (доходы/расходы/категории) считается СТРОГО по операциям, корректировки её не искажают
  const periodTx = sortByDateDesc(filterByPeriod(allTransactions, period, customFrom, customTo, cycle.today));
  let periodIncomeCents = 0;
  let periodExpenseCents = 0;
  for (const tx of periodTx) {
    const amtCents = Math.round((Number(tx.amount) || 0) * 100);
    if (tx.type === "income") periodIncomeCents += amtCents;
    else periodExpenseCents += amtCents;
  }
  const periodNetCents = periodIncomeCents - periodExpenseCents;

  // Общий баланс с корректировками: в LIVE берём серверные агрегаты по ВСЕМ строкам D1 (независимо от лимита 500)
  const serverBS = options.balanceState !== undefined
    ? options.balanceState
    : (state.apiUrl ? state.serverBalanceState : null);

  let txIncomeCents = loadedIncomeCents;
  let txExpenseCents = loadedExpenseCents;
  let txNetCents = loadedIncomeCents - loadedExpenseCents;
  let allCount = allTransactions.length;
  let adjustmentsCount = 0;
  let adjustmentsTotalCents = 0;
  let balanceCents = txNetCents;
  let lastAdjustment = null;

  if (serverBS && Number.isFinite(Number(serverBS.balanceCents))) {
    txIncomeCents = Math.trunc(Number(serverBS.txIncomeCents || 0));
    txExpenseCents = Math.trunc(Number(serverBS.txExpenseCents || 0));
    txNetCents = Math.trunc(Number(serverBS.txNetCents ?? (txIncomeCents - txExpenseCents)));
    allCount = Math.trunc(Number(serverBS.txCount ?? allTransactions.length));
    adjustmentsCount = Math.trunc(Number(serverBS.adjustmentsCount || 0));
    adjustmentsTotalCents = Math.trunc(Number(serverBS.adjustmentsTotalCents || 0));
    balanceCents = Math.trunc(Number(serverBS.balanceCents));
    lastAdjustment = serverBS.lastAdjustment || null;
  } else if (!state.apiUrl) {
    const adjs = Array.isArray(options.demoAdjustments) ? options.demoAdjustments : (state.demoAdjustments || []);
    adjustmentsCount = adjs.length;
    adjustmentsTotalCents = adjs.reduce((acc, a) => acc + Math.trunc(Number(a.deltaCents) || 0), 0);
    balanceCents = txNetCents + adjustmentsTotalCents;
    lastAdjustment = adjs.length ? adjs[adjs.length - 1] : null;
  }

  // Обязательные платежи текущего зарплатного цикла (7-е текущего .. 6-е следующего включительно)
  const normalizedBills = normalizeBillsForCycle(bills || [], cycle);
  const enabledBills = normalizedBills.filter((b) => isBillEnabled(b));
  let unpaidBillsCents = 0;
  let paidBillsCount = 0;
  for (const b of enabledBills) {
    if (isBillPaidForCycle(b, cycle)) {
      paidBillsCount++;
    } else {
      unpaidBillsCents += Math.round((Number(b.amount) || 0) * 100);
    }
  }
  const enabledBillsCount = enabledBills.length;

  // Резерв накоплений на текущий зарплатный цикл (не вычитается повторно, если отмечено «уже исключены»)
  const goalCents = Math.round(Math.max(0, Number(savingsGoal || 0)) * 100);
  const savingsExcluded = options.savingsExcludedForCycle !== undefined
    ? Boolean(options.savingsExcludedForCycle)
    : (state.apiUrl ? Boolean(state.savingsExcludedForCycle) : Boolean(state.demoCycleSavingsExcluded?.[cycle.cycleKey]));
  const effectiveSavingsCents = savingsExcluded ? 0 : goalCents;

  // Новая формула дневного бюджета:
  // Доступно = баланс с корректировками − неоплаченные обязательные счета цикла − резерв накоплений цикла
  // Можно сегодня = max(0, floor(Доступно / оставшиеся_дни_до_7_числа)) с округлением вниз до цента
  const availableCents = balanceCents - unpaidBillsCents - effectiveSavingsCents;
  const dailySafeCents = availableCents > 0 ? Math.floor(availableCents / remainingDays) : 0;
  const deficitCents = availableCents < 0 ? Math.abs(availableCents) : 0;

  const partnerOwesCents = Math.max(0, allSharedExpenseCents - allPartnerRefundsCents);

  return {
    cycle,
    currentYm,
    monthTitle: getMonthTitleRu(cycle.today),
    daysInMonth,
    remainingDays,
    periodTx,
    periodIncomeCents,
    periodExpenseCents,
    periodNetCents,
    periodIncome: Number((periodIncomeCents / 100).toFixed(2)),
    periodExpense: Number((periodExpenseCents / 100).toFixed(2)),
    periodNet: Number((periodNetCents / 100).toFixed(2)),
    txIncomeCents,
    txExpenseCents,
    txNetCents,
    allIncome: Number((txIncomeCents / 100).toFixed(2)),
    allExpense: Number((txExpenseCents / 100).toFixed(2)),
    allNet: Number((txNetCents / 100).toFixed(2)),
    adjustmentsCount,
    adjustmentsTotalCents,
    adjustmentsTotal: Number((adjustmentsTotalCents / 100).toFixed(2)),
    balanceCents,
    balance: Number((balanceCents / 100).toFixed(2)),
    lastAdjustment,
    allCount,
    monthIncome: Number((monthIncomeCents / 100).toFixed(2)),
    monthExpense: Number((monthExpenseCents / 100).toFixed(2)),
    monthNet: Number(((monthIncomeCents - monthExpenseCents) / 100).toFixed(2)),
    goalCents,
    goal: Number((goalCents / 100).toFixed(2)),
    savingsExcluded,
    effectiveSavingsCents,
    effectiveSavings: Number((effectiveSavingsCents / 100).toFixed(2)),
    unpaidBillsCents,
    unpaidBillsTotal: Number((unpaidBillsCents / 100).toFixed(2)),
    paidBillsCount,
    enabledBillsCount,
    availableCents,
    freeAfterSavingsAndBills: Number((availableCents / 100).toFixed(2)),
    deficitCents,
    deficit: Number((deficitCents / 100).toFixed(2)),
    dailySafeCents,
    dailySafe: Number((dailySafeCents / 100).toFixed(2)),
    sharedExpense: Number((allSharedExpenseCents / 100).toFixed(2)),
    partnerRefunds: Number((allPartnerRefundsCents / 100).toFixed(2)),
    partnerOwes: Number((partnerOwesCents / 100).toFixed(2))
  };
}

function sortByDateDesc(list) {
  return [...list].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function renderAll() {
  const metrics = computeFinancialMetrics(state.transactions, state.bills, state.savingsGoal, state.period, state.customFrom, state.customTo);
  renderHeaderPeriodLabel(metrics);
  renderHome(metrics);
  renderHistory(metrics.periodTx);
  renderAnalytics(metrics.periodTx);
}

function renderHeaderPeriodLabel(metrics) {
  const labelEl = document.getElementById("currentPeriodLabel");
  if (!labelEl) return;
  const monthTitle = metrics?.monthTitle || getMonthTitleRu();
  let customText = "Произвольный период • EUR";
  if (state.customFrom || state.customTo) {
    customText = `${state.customFrom || "…"} → ${state.customTo || "…"} • EUR`;
  }
  const labels = {
    week: "Последние 7 дней • EUR",
    month: `${monthTitle} • EUR`,
    all: "Все учтённые операции • EUR",
    custom: customText
  };
  labelEl.textContent = labels[state.period] || `${monthTitle} • EUR`;
}

function renderHome(metrics) {
  state.lastHomeMetrics = metrics;
  refreshOpenWhatIfModal();

  const {
    cycle,
    remainingDays,
    periodTx,
    periodIncomeCents,
    periodExpenseCents,
    periodNetCents,
    txIncomeCents,
    txExpenseCents,
    txNetCents,
    adjustmentsCount,
    adjustmentsTotalCents,
    balanceCents,
    lastAdjustment,
    allCount,
    monthIncome,
    monthExpense,
    goalCents,
    goal,
    savingsExcluded,
    effectiveSavingsCents,
    unpaidBillsCents,
    paidBillsCount,
    enabledBillsCount,
    availableCents,
    deficitCents,
    dailySafeCents,
    sharedExpense,
    partnerOwes
  } = metrics;

  // Оценка финансового пульса по текущему месяцу (Health Score 0..100)
  const savingsRate = monthIncome > 0 ? ((monthIncome - monthExpense) / monthIncome) * 100 : 50;
  const pulseScore = Math.min(99, Math.max(40, Math.round(50 + savingsRate * 0.7)));
  document.getElementById("healthScoreBadge").textContent = `${pulseScore} PULSE`;

  // 1. Главный крупный показатель: Общий баланс PULSE с корректировками
  document.getElementById("summaryBalance").textContent = formatCentsEUR(balanceCents);

  // Компактная строка обратного отсчёта до следующей зарплаты (7-го числа)
  const paydayLineEl = document.getElementById("paydayCountdownLine");
  if (paydayLineEl) {
    paydayLineEl.textContent = `До зарплаты — ${pluralDaysRu(remainingDays)} (${formatShortDateRu(cycle.nextPayday)})`;
  }

  // 2. Компактный показатель: Оценка «Можно сегодня» (до следующей зарплаты, округление вниз до цента)
  document.getElementById("dailySafeHero").textContent = formatCentsEUR(dailySafeCents);

  // 3. Компактные доходы и расходы за выбранный период (строго без корректировок)
  const periodLabels = {
    week: { bal: "Итог за 7 дн. (Д−Р)", inc: "Доходы (7 дн.)", exp: "Расходы (7 дн.)" },
    month: { bal: "Итог месяца (Д−Р)", inc: "Доходы (мес.)", exp: "Расходы (мес.)" },
    all: { bal: "Итог всех записей", inc: "Доходы (все)", exp: "Расходы (все)" },
    custom: { bal: "Итог периода (Д−Р)", inc: "Доходы (пер.)", exp: "Расходы (пер.)" }
  };
  const pLbl = periodLabels[state.period] || periodLabels.month;
  const incLblEl = document.getElementById("summaryIncomeLabel");
  const expLblEl = document.getElementById("summaryExpenseLabel");
  if (incLblEl) incLblEl.textContent = pLbl.inc;
  if (expLblEl) expLblEl.textContent = pLbl.exp;

  document.getElementById("summaryIncome").textContent = "+" + formatCentsEUR(periodIncomeCents);
  document.getElementById("summaryExpense").textContent = "−" + formatCentsEUR(periodExpenseCents);
  document.getElementById("summaryCount").textContent = String(periodTx.length);

  // 4. Подробное объяснение внутри всплывающей панели ⓘ (#vaultInfoPopover)
  const allTimeNoteEl = document.getElementById("allTimeSummaryNote");
  if (allTimeNoteEl) {
    const adjPart = adjustmentsCount > 0
      ? `, сверки <span class="sensitive-num">${formatCentsEUR(adjustmentsTotalCents, true)}</span>`
      : "";
    allTimeNoteEl.innerHTML =
      `Баланс PULSE: <strong class="sensitive-num">${formatCentsEUR(balanceCents)}</strong> (операций: ${allCount}, Д−Р <span class="sensitive-num">${formatCentsEUR(txNetCents, true)}</span>: +<span class="sensitive-num">${formatCentsEUR(txIncomeCents)}</span> / −<span class="sensitive-num">${formatCentsEUR(txExpenseCents)}</span>${adjPart}). Оценка по записям, не баланс банка.`;
  }

  const periodNetInfoEl = document.getElementById("periodNetInfoRow");
  if (periodNetInfoEl) {
    periodNetInfoEl.innerHTML =
      `${escapeHtml(pLbl.bal)}: <strong class="sensitive-num">${formatCentsEUR(periodNetCents, true)}</strong> (операций в периоде: ${periodTx.length}; сверки в статистику не входят).`;
  }

  const subtextEl = document.getElementById("dailySafeSubtext");
  if (subtextEl) {
    const cycleLabel = `${formatShortDateRu(cycle.cycleStart)}–${formatShortDateRu(cycle.cycleEnd)}, зарплата ${formatShortDateRu(cycle.nextPayday)}`;
    const savingsPart = savingsExcluded && goalCents > 0
      ? `копилка <span class="sensitive-num">€0.00</span> (уже отложено в цикле)`
      : `копилка <span class="sensitive-num">${formatCentsEUR(effectiveSavingsCents)}</span>`;
    const formulaHtml =
      `баланс <span class="sensitive-num">${formatCentsEUR(balanceCents)}</span> − счета <span class="sensitive-num">${formatCentsEUR(unpaidBillsCents)}</span> − ${savingsPart}`;

    if (availableCents >= 0) {
      subtextEl.innerHTML =
        `Цикл (${escapeHtml(cycleLabel)}): доступно <strong class="sensitive-num">${formatCentsEUR(availableCents)}</strong> на ${pluralDaysRu(remainingDays)} → <strong class="sensitive-num">${formatCentsEUR(dailySafeCents)}</strong>/день (${formulaHtml}).`;
    } else {
      subtextEl.innerHTML =
        `Цикл (${escapeHtml(cycleLabel)}): можно сегодня <strong class="sensitive-num">€0.00</strong>, дефицит <strong class="sensitive-num">${formatCentsEUR(deficitCents)}</strong> на ${pluralDaysRu(remainingDays)} (${formulaHtml}).`;
    }
  }

  const undoBtn = document.getElementById("undoLastReconcileBtn");
  if (undoBtn) {
    undoBtn.classList.toggle("hidden", !lastAdjustment);
  }

  // Плитка Сплит 50/50
  document.getElementById("summaryShared").textContent = formatEUR(sharedExpense);
  const sharedWhoEl = document.getElementById("sharedWhoOwesText");
  if (sharedWhoEl) {
    sharedWhoEl.innerHTML = partnerOwes > 0
      ? `К возврату тебе: <span class="sensitive-num">€${partnerOwes.toFixed(2)}</span>`
      : `Расчёты закрыты ✓`;
  }

  // Виджет обязательных счетов текущего зарплатного цикла
  const billsSubEl = document.getElementById("billsStatusSub");
  if (billsSubEl) {
    if (enabledBillsCount === 0) {
      billsSubEl.textContent = state.bills.length > 0
        ? `Все счета на паузе (${state.bills.length}) • Нажми для настройки`
        : "План счетов пуст • Нажми, чтобы добавить";
    } else if (unpaidBillsCents > 0) {
      billsSubEl.innerHTML = `До ${escapeHtml(formatShortDateRu(cycle.cycleEnd))}: оплачено ${paidBillsCount} из ${enabledBillsCount} • К оплате: <span class="sensitive-num">${formatCentsEUR(unpaidBillsCents)}</span>`;
    } else {
      billsSubEl.textContent = `Все обязательные счета до ${formatShortDateRu(cycle.cycleEnd)} (${enabledBillsCount}) оплачены ✓`;
    }
  }

  // Плитка ежемесячного плана накоплений
  document.getElementById("savingsGoalValue").textContent =
    goalCents % 100 === 0 ? `€${goalCents / 100}` : formatCentsEUR(goalCents);
  document.getElementById("freeAfterSavingsValue").textContent =
    goalCents <= 0
      ? "План отключён"
      : (savingsExcluded ? "Отложено в цикле ✓" : "Резерв на цикл");

  const circumference = 175.9;
  const ratio = goal > 0 ? Math.min(1, Math.max(0, savingsExcluded ? 1 : (monthIncome - monthExpense) / goal)) : 0;
  const offset = circumference - ratio * circumference;
  document.getElementById("savingsRingCircle").style.strokeDashoffset = String(offset.toFixed(1));

  // Короткий совет без повторения цифр из карточки
  renderSmartInsight(periodTx, metrics.periodIncome, metrics.periodExpense);

  // Лента последних операций по дням
  const recentContainer = document.getElementById("recentTxList");
  const recent = periodTx.slice(0, 7);
  if (recent.length === 0) {
    if (state.apiUrl && !hasTelegramAuth()) {
      recentContainer.innerHTML = `<div class="empty-state">Нужен вход через Telegram: реальные данные доступны при открытии внутри бота. Для автономной работы переключи на DEMO.</div>`;
    } else {
      recentContainer.innerHTML = `<div class="empty-state">За выбранный период нет операций</div>`;
    }
    return;
  }
  recentContainer.innerHTML = renderGroupedByDayHTML(recent);
  bindTxItemClicks(recentContainer);
}

function renderSmartInsight(periodTx, totalIncome, totalExpense) {
  const el = document.getElementById("smartInsightText");
  if (!el) return;
  if (periodTx.length === 0) {
    el.textContent = "Добавь операцию или переключи период в верхней панели.";
    return;
  }

  const cafeSpent = periodTx
    .filter((t) => t.type === "expense" && t.category === "Кафе и доставка")
    .reduce((a, b) => a + Number(b.amount), 0);

  if (totalIncome > 0 && totalExpense < totalIncome * 0.45) {
    el.textContent = "Спокойный темп: больше половины доходов выбранного периода сохранено.";
  } else if (cafeSpent > 45) {
    el.textContent = "Заметная статья трат в этом периоде — кафе и доставка.";
  } else {
    el.textContent = "Быстрый ввод ниже понимает магазин, сумму и пометку «50%».";
  }
}

function renderGroupedByDayHTML(txList) {
  const groups = new Map();
  for (const tx of txList) {
    const d = String(tx.date).slice(0, 10);
    if (!groups.has(d)) groups.set(d, []);
    groups.get(d).push(tx);
  }

  const htmlParts = [];
  for (const [dateStr, items] of groups.entries()) {
    let daySum = 0;
    for (const i of items) {
      daySum += i.type === "income" ? Number(i.amount) : -Number(i.amount);
    }
    const daySumFormatted = (daySum >= 0 ? "+" : "−") + formatEUR(Math.abs(daySum));

    htmlParts.push(`
      <div class="day-group">
        <div class="day-block-head">
          <span>${formatHumanDayLabel(dateStr)}</span>
          <span class="sensitive-num">${daySumFormatted}</span>
        </div>
        ${items.map(renderTxRowHTML).join("")}
      </div>
    `);
  }
  return htmlParts.join("");
}

function renderTxRowHTML(tx) {
  const isIncome = tx.type === "income";
  const sign = isIncome ? "+" : "−";
  const meta = getCategoryMeta(tx.type, tx.category);

  return `
    <div class="tx-row" data-tx-id="${escapeHtml(tx.id)}">
      <div class="tx-left">
        <div class="tx-badge">${meta.icon}</div>
        <div class="tx-main">
          <div class="tx-title">${escapeHtml(tx.description || tx.category)}</div>
          <div class="tx-sub">${escapeHtml(tx.category)}</div>
        </div>
      </div>
      <div class="tx-right-group">
        <div class="tx-val ${tx.type} sensitive-num">${sign}${formatEUR(tx.amount)}</div>
        <button type="button" class="tx-quick-del" data-quick-del-id="${escapeHtml(tx.id)}" title="Удалить запись" aria-label="Удалить запись">×</button>
      </div>
    </div>
  `;
}

function bindTxItemClicks(container) {
  container.querySelectorAll(".tx-quick-del").forEach((delBtn) => {
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.mutationInFlight) return;
      const targetId = delBtn.getAttribute("data-quick-del-id");
      if (!targetId) return;
      triggerHaptic("light");
      askNativeConfirm("Удалить эту операцию?", async () => {
        if (state.mutationInFlight) return;
        state.mutationInFlight = true;
        delBtn.disabled = true;
        try {
          const res = await executeServerDelete(targetId);
          if (!res.ok) {
            showToast(`Ошибка удаления: ${res.error}`);
            return;
          }
          showToast("Операция удалена");
        } finally {
          state.mutationInFlight = false;
          delBtn.disabled = false;
        }
      });
    });
  });

  container.querySelectorAll(".tx-row").forEach((el) => {
    el.addEventListener("click", () => {
      triggerHaptic("light");
      openTxDetailModal(el.getAttribute("data-tx-id"));
    });
  });
}

function renderHistory(periodTx) {
  populateHistoryCategorySelect();
  const q = state.historySearchQuery.trim().toLowerCase();

  const filtered = periodTx.filter((tx) => {
    if (state.historyTypeFilter !== "all" && tx.type !== state.historyTypeFilter) return false;
    if (state.historyCategoryFilter !== "all" && tx.category !== state.historyCategoryFilter) return false;
    if (q) {
      const hay = `${tx.category} ${tx.description} ${tx.amount}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById("historyCountBadge").textContent = String(filtered.length);
  const listEl = document.getElementById("historyTxList");

  if (filtered.length === 0) {
    if (state.apiUrl && !hasTelegramAuth()) {
      listEl.innerHTML = `<div class="empty-state">Режим LIVE: реальные данные доступны только при входе через Telegram. Для автономной работы переключи на DEMO.</div>`;
    } else {
      listEl.innerHTML = `<div class="empty-state">Ничего не найдено</div>`;
    }
    return;
  }

  listEl.innerHTML = renderGroupedByDayHTML(filtered);
  bindTxItemClicks(listEl);
}

function populateHistoryCategorySelect() {
  const select = document.getElementById("filterCategory");
  const currentVal = state.historyCategoryFilter;
  const allCats = new Set();
  CATEGORIES.expense.forEach((c) => allCats.add(c.name));
  CATEGORIES.income.forEach((c) => allCats.add(c.name));
  state.transactions.forEach((tx) => allCats.add(tx.category));

  select.innerHTML =
    `<option value="all">Все категории</option>` +
    [...allCats].map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join("");
  select.value = allCats.has(currentVal) ? currentVal : "all";
}

function renderAnalytics(periodTx) {
  let totalExpense = 0;
  const catTotals = new Map();
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];

  for (const tx of periodTx) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "expense") {
      totalExpense += amt;
      catTotals.set(tx.category, (catTotals.get(tx.category) || 0) + amt);

      const d = new Date(String(tx.date).slice(0, 10) + "T12:00:00");
      if (!isNaN(d.getTime())) {
        const dayIndex = (d.getDay() + 6) % 7;
        weekdayTotals[dayIndex] += amt;
      }
    }
  }

  const sortedCats = [...catTotals.entries()].sort((a, b) => b[1] - a[1]);

  // Фокус на выбранной категории бублика
  if (state.focusedDonutCategory && !catTotals.has(state.focusedDonutCategory)) {
    state.focusedDonutCategory = null;
  }

  const centerLabelEl = document.getElementById("donutCenterLabel");
  const centerTotalEl = document.getElementById("analyticsTotalExpenseLabel");

  if (state.focusedDonutCategory) {
    const focusedAmt = catTotals.get(state.focusedDonutCategory) || 0;
    const pct = totalExpense > 0 ? Math.round((focusedAmt / totalExpense) * 100) : 0;
    centerLabelEl.textContent = `${state.focusedDonutCategory} (${pct}%)`;
    centerTotalEl.textContent = "€" + Math.round(focusedAmt);
  } else {
    centerLabelEl.textContent = "Все траты";
    centerTotalEl.textContent = "€" + Math.round(totalExpense);
  }

  // 1. Интерактивный SVG Donut Chart
  const svgEl = document.getElementById("donutSvg");
  const legendEl = document.getElementById("donutLegend");
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  if (totalExpense <= 0) {
    svgEl.innerHTML = `<circle cx="75" cy="75" r="${radius}" fill="none" stroke="#ecebe6" stroke-width="18" />`;
    legendEl.innerHTML = `<div class="empty-state" style="padding:8px 0;">Нет расходов</div>`;
  } else {
    let accumulatedPct = 0;
    const circles = [`<circle cx="75" cy="75" r="${radius}" fill="none" stroke="#ecebe6" stroke-width="18" />`];

    for (const [catName, amt] of sortedCats.slice(0, 6)) {
      const pct = amt / totalExpense;
      const strokeLen = pct * circumference;
      const offset = -accumulatedPct * circumference;
      const meta = getCategoryMeta("expense", catName);
      const isDimmed = state.focusedDonutCategory && state.focusedDonutCategory !== catName;

      circles.push(`
        <circle
          class="donut-segment"
          data-cat="${escapeHtml(catName)}"
          cx="75" cy="75" r="${radius}"
          fill="none"
          stroke="${meta.color}"
          stroke-width="${state.focusedDonutCategory === catName ? 22 : 18}"
          opacity="${isDimmed ? 0.35 : 1}"
          stroke-dasharray="${strokeLen.toFixed(1)} ${circumference.toFixed(1)}"
          stroke-dashoffset="${offset.toFixed(1)}"
        />
      `);
      accumulatedPct += pct;
    }
    svgEl.innerHTML = circles.join("");

    legendEl.innerHTML = sortedCats
      .slice(0, 5)
      .map(([catName, amt]) => {
        const meta = getCategoryMeta("expense", catName);
        const pct = Math.round((amt / totalExpense) * 100);
        const activeClass = state.focusedDonutCategory === catName ? "active" : "";
        return `
          <div class="legend-item ${activeClass}" data-cat="${escapeHtml(catName)}">
            <div class="legend-left">
              <span class="legend-swatch" style="background:${meta.color}"></span>
              <span class="legend-name">${escapeHtml(catName)}</span>
            </div>
            <span class="legend-pct">${pct}% • €${Math.round(amt)}</span>
          </div>
        `;
      })
      .join("");

    const toggleDonutFocus = (cat) => {
      triggerHaptic("light");
      state.focusedDonutCategory = state.focusedDonutCategory === cat ? null : cat;
      renderAnalytics(periodTx);
    };

    svgEl.querySelectorAll(".donut-segment").forEach((seg) => {
      seg.addEventListener("click", () => toggleDonutFocus(seg.getAttribute("data-cat")));
    });
    legendEl.querySelectorAll(".legend-item").forEach((item) => {
      item.addEventListener("click", () => toggleDonutFocus(item.getAttribute("data-cat")));
    });
  }

  // 2. График по дням недели (Пн–Вс)
  const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const maxDayAmt = Math.max(...weekdayTotals, 1);
  const peakIdx = weekdayTotals.indexOf(Math.max(...weekdayTotals));

  if (weekdayTotals[peakIdx] > 0) {
    document.getElementById("peakDayLabel").textContent = `Пик: ${dayNames[peakIdx]} (€${Math.round(weekdayTotals[peakIdx])})`;
  }

  document.getElementById("weekdayChart").innerHTML = weekdayTotals
    .map((amt, idx) => {
      const hPct = amt > 0 ? Math.max(10, Math.round((amt / maxDayAmt) * 100)) : 4;
      const isPeak = amt > 0 && idx === peakIdx;
      return `
        <div class="day-col" title="€${amt.toFixed(2)}">
          <div class="day-bar-wrap">
            <div class="day-bar-fill ${isPeak ? "peak" : ""}" style="height:${hPct}%"></div>
          </div>
          <span class="day-name">${dayNames[idx]}</span>
        </div>
      `;
    })
    .join("");

  // 3. Полоски категорий со светофором бюджетов (клик меняет лимит)
  const catContainer = document.getElementById("categoryChart");
  if (totalExpense <= 0) {
    catContainer.innerHTML = `<div class="empty-state">За этот период нет расходов</div>`;
    return;
  }

  catContainer.innerHTML = sortedCats
    .map(([category, amount]) => {
      const meta = getCategoryMeta("expense", category);
      const limit = Number(state.catLimits[category] || meta.defaultLimit || 100);
      const limitPct = Math.round((amount / limit) * 100);

      let badgeClass = "";
      let barColor = meta.color;
      if (limitPct >= 100) {
        badgeClass = "over";
        barColor = "var(--coral)";
      } else if (limitPct >= 80) {
        badgeClass = "warn";
        barColor = "var(--amber)";
      }

      return `
        <div class="bar-row" data-limit-cat="${escapeHtml(category)}" title="Нажми, чтобы изменить месячный лимит">
          <div class="bar-header">
            <span>${meta.icon} ${escapeHtml(category)}</span>
            <span class="limit-badge ${badgeClass}">€${amount.toFixed(0)} / лимит €${limit} (${limitPct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.min(100, Math.max(limitPct, 4))}%; background:${barColor}"></div>
          </div>
        </div>
      `;
    })
    .join("");

  catContainer.querySelectorAll(".bar-row").forEach((row) => {
    row.addEventListener("click", () => {
      const cat = row.getAttribute("data-limit-cat");
      const currentLimit = state.catLimits[cat] || 100;
      const input = prompt(`Месячный лимит для категории «${cat}» (€):`, String(currentLimit));
      if (input === null) return;
      const val = Number(input.replace(",", "."));
      if (Number.isFinite(val) && val > 0) {
        state.catLimits[cat] = Math.round(val);
        saveCatLimits();
        renderAnalytics(periodTx);
      }
    });
  });
}

// Шторка Плана накоплений
function renderGoalsModal() {
  const inputEl = document.getElementById("monthlySavingsInput");
  if (inputEl) inputEl.value = String(state.savingsGoal);
  const errEl = document.getElementById("goalsFormError");
  if (errEl) errEl.classList.add("hidden");

  const cycle = getPayCycleInfo();
  const isExcluded = state.apiUrl
    ? Boolean(state.savingsExcludedForCycle)
    : Boolean(state.demoCycleSavingsExcluded?.[cycle.cycleKey]);
  const chkEl = document.getElementById("cycleSavingsExcludedCheck");
  const lblEl = document.getElementById("cycleSavingsExcludedLabel");
  if (chkEl) chkEl.checked = isExcluded;
  if (lblEl) {
    lblEl.textContent = `Накопления цикла ${formatShortDateRu(cycle.cycleStart)}–${formatShortDateRu(cycle.cycleEnd)} уже отложены (не вычитать повторно)`;
  }

  const demoSection = document.getElementById("demoPocketsSection");
  const pocketsEl = document.getElementById("pocketsList");
  if (!state.apiUrl) {
    demoSection?.classList.remove("hidden");
    if (pocketsEl) {
      const pockets = getDefaultPockets();
      pocketsEl.innerHTML = pockets
        .map((p) => {
          const pct = Math.round((p.current / p.target) * 100);
          return `
            <div class="pocket-card">
              <div>
                <div class="bill-name">${escapeHtml(p.name)}</div>
                <div class="bill-day">Накоплено <span class="sensitive-num">€${p.current}</span> из <span class="sensitive-num">€${p.target}</span> (${pct}%)</div>
              </div>
              <div class="bill-amt sensitive-num">€${p.current}</div>
            </div>
          `;
        })
        .join("");
    }
  } else {
    demoSection?.classList.add("hidden");
    if (pocketsEl) pocketsEl.innerHTML = "";
  }
}

function openBillEditorForm(bill = null) {
  const formEl = document.getElementById("billEditorForm");
  const titleEl = document.getElementById("billEditorTitle");
  const nameEl = document.getElementById("billNameInput");
  const amtEl = document.getElementById("billAmountInput");
  const dayEl = document.getElementById("billDayInput");
  const errEl = document.getElementById("billFormError");
  if (!formEl) return;

  errEl?.classList.add("hidden");
  if (bill) {
    state.editingBillId = String(bill.id);
    if (titleEl) titleEl.textContent = "Изменить счёт";
    if (nameEl) nameEl.value = bill.name || "";
    if (amtEl) amtEl.value = String(bill.amount ?? "");
    if (dayEl) dayEl.value = String(parseBillDayNumber(bill));
  } else {
    state.editingBillId = null;
    if (titleEl) titleEl.textContent = "Новый обязательный счёт";
    if (nameEl) nameEl.value = "";
    if (amtEl) amtEl.value = "";
    if (dayEl) dayEl.value = "1";
  }
  formEl.classList.remove("hidden");
  nameEl?.focus();
}

function closeBillEditorForm() {
  state.editingBillId = null;
  document.getElementById("billFormError")?.classList.add("hidden");
  document.getElementById("billEditorForm")?.classList.add("hidden");
}

// Шторка Обязательных счетов (по текущему зарплатному циклу 7-е .. 6-е)
function renderBillsModal() {
  const container = document.getElementById("billsChecklist");
  if (!container) return;
  const cycle = getPayCycleInfo();
  state.bills = normalizeBillsForCycle(state.bills, cycle);

  if (!state.bills.length) {
    container.innerHTML = `<div class="empty-state">Список обязательных счетов пока пуст. Нажми «+ Добавить счёт», чтобы задать ежемесячный платёж.</div>`;
    return;
  }

  // Сортируем по дате наступления внутри текущего зарплатного цикла
  const sortedBills = [...state.bills].sort((a, b) => String(a.dueDate || "").localeCompare(String(b.dueDate || "")));

  container.innerHTML = sortedBills
    .map((b) => {
      const enabled = isBillEnabled(b);
      const occ = getBillCycleOccurrence(b.dayOfMonth, cycle);
      const paidInCycle = isBillPaidForCycle(b, cycle);
      const isOverdue = enabled && !paidInCycle && occ.dueDate < cycle.today;
      const dueLabel = `${formatShortDateRu(occ.dueDate)}${occ.adjusted ? ` (перенос с ${occ.dayOfMonth}-го)` : ""}`;
      const statusLabel = !enabled
        ? "Отключён"
        : (paidInCycle ? "Оплачено в цикле" : (isOverdue ? "Просрочен • к оплате" : "Ожидает оплаты"));
      return `
        <div class="bill-row ${paidInCycle ? "paid" : ""} ${enabled ? "" : "disabled"}" data-bill-id="${escapeHtml(b.id)}">
          <div class="bill-left">
            <div class="bill-check" title="${enabled ? "Отметить оплату" : "Счёт отключён"}">${enabled ? (paidInCycle ? "✓" : "") : "—"}</div>
            <div>
              <div class="bill-name">${escapeHtml(b.name)}</div>
              <div class="bill-day">${escapeHtml(dueLabel)} • ${escapeHtml(statusLabel)}</div>
            </div>
          </div>
          <div class="bill-right-group">
            <div class="bill-amt sensitive-num">€${Number(b.amount).toFixed(2)}</div>
            <button type="button" class="bill-action-btn" data-bill-edit="${escapeHtml(b.id)}" title="Изменить">✏️</button>
            <button type="button" class="bill-action-btn" data-bill-toggle-enabled="${escapeHtml(b.id)}" title="${enabled ? "Отключить" : "Включить"}">${enabled ? "⏸" : "▶"}</button>
            <button type="button" class="bill-action-btn danger" data-bill-del="${escapeHtml(b.id)}" title="Удалить">✕</button>
          </div>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".bill-row").forEach((row) => {
    row.addEventListener("click", async () => {
      if (state.mutationInFlight) return;
      const billId = row.getAttribute("data-bill-id");
      const bill = state.bills.find((x) => String(x.id) === String(billId));
      if (!bill || !isBillEnabled(bill)) return;

      triggerHaptic("light");
      const activeCycle = getPayCycleInfo();
      const occ = getBillCycleOccurrence(bill.dayOfMonth, activeCycle);
      const targetYm = occ.dueYearMonth;
      const nextPaid = !isBillPaidForCycle(bill, activeCycle);

      if (!state.apiUrl) {
        if (!bill.paidMonths || typeof bill.paidMonths !== "object") bill.paidMonths = {};
        if (nextPaid) bill.paidMonths[targetYm] = true;
        else delete bill.paidMonths[targetYm];
        bill.paid = nextPaid;
        bill.paidMonth = nextPaid ? targetYm : null;
        saveBills();
        renderBillsModal();
        renderAll();
        return;
      }

      state.mutationInFlight = true;
      try {
        const res = await apiCallN8n("bill_payment_set", {
          billId: bill.id,
          yearMonth: targetYm,
          date: activeCycle.today,
          paid: nextPaid
        }, { returnError: true });
        if (!res || !res.ok) {
          markSyncFailure(res?.error);
          showToast(`Ошибка сохранения статуса: ${res?.error || "нет связи"}`);
          return;
        }
        applyServerPlanner(res.planner, activeCycle.today);
        markSyncSuccess();
        renderBillsModal();
        renderAll();
      } finally {
        state.mutationInFlight = false;
      }
    });
  });

  container.querySelectorAll("[data-bill-edit]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const billId = btn.getAttribute("data-bill-edit");
      const bill = state.bills.find((x) => String(x.id) === String(billId));
      if (bill) openBillEditorForm(bill);
    });
  });

  container.querySelectorAll("[data-bill-toggle-enabled]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (state.mutationInFlight) return;
      const billId = btn.getAttribute("data-bill-toggle-enabled");
      const bill = state.bills.find((x) => String(x.id) === String(billId));
      if (!bill) return;

      const todayIso = getTodayVilniusIso();
      const nextEnabled = !isBillEnabled(bill);
      triggerHaptic("light");

      if (!state.apiUrl) {
        bill.enabled = nextEnabled;
        if (!nextEnabled) {
          bill.paid = false;
          bill.paidMonth = null;
        }
        saveBills();
        renderBillsModal();
        renderAll();
        return;
      }

      state.mutationInFlight = true;
      btn.disabled = true;
      try {
        const res = await apiCallN8n("bill_update", {
          id: bill.id,
          name: bill.name,
          amount: bill.amount,
          dayOfMonth: bill.dayOfMonth,
          enabled: nextEnabled,
          date: todayIso,
          yearMonth: todayIso.slice(0, 7)
        }, { returnError: true });
        if (!res || !res.ok) {
          markSyncFailure(res?.error);
          showToast(`Ошибка обновления счёта: ${res?.error || "нет связи"}`);
          return;
        }
        applyServerPlanner(res.planner, todayIso);
        markSyncSuccess();
        renderBillsModal();
        renderAll();
      } finally {
        state.mutationInFlight = false;
        btn.disabled = false;
      }
    });
  });

  container.querySelectorAll("[data-bill-del]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.mutationInFlight) return;
      const billId = btn.getAttribute("data-bill-del");
      const bill = state.bills.find((x) => String(x.id) === String(billId));
      if (!bill) return;

      askNativeConfirm(`Удалить счёт «${bill.name}»?`, async () => {
        if (state.mutationInFlight) return;
        const todayIso = getTodayVilniusIso();

        if (!state.apiUrl) {
          state.bills = state.bills.filter((x) => String(x.id) !== String(billId));
          saveBills();
          renderBillsModal();
          renderAll();
          showToast("Счёт удалён");
          return;
        }

        state.mutationInFlight = true;
        btn.disabled = true;
        try {
          const res = await apiCallN8n("bill_delete", { id: bill.id, date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
          if (!res || !res.ok) {
            markSyncFailure(res?.error);
            showToast(`Ошибка удаления счёта: ${res?.error || "нет связи"}`);
            return;
          }
          applyServerPlanner(res.planner, todayIso);
          markSyncSuccess();
          renderBillsModal();
          renderAll();
          showToast("Счёт удалён");
        } finally {
          state.mutationInFlight = false;
          btn.disabled = false;
        }
      });
    });
  });
}

// Шторка сверки фактического баланса
function updateReconcilePreview() {
  const metrics = computeFinancialMetrics(state.transactions, state.bills, state.savingsGoal, state.period, state.customFrom, state.customTo);
  const curEl = document.getElementById("recPreviewCurrent");
  const tgtEl = document.getElementById("recPreviewTarget");
  const dltEl = document.getElementById("recPreviewDelta");
  const inputEl = document.getElementById("reconcileActualInput");
  if (!curEl || !tgtEl || !dltEl || !inputEl) return;

  curEl.textContent = formatCentsEUR(metrics.balanceCents);
  const parsed = parseSignedMoneyInput(inputEl.value);
  if (!parsed) {
    tgtEl.textContent = "—";
    dltEl.textContent = "€0.00";
    dltEl.style.color = "";
    return;
  }

  const deltaCents = parsed.cents - metrics.balanceCents;
  tgtEl.textContent = formatCentsEUR(parsed.cents);
  if (deltaCents === 0) {
    dltEl.textContent = "€0.00 (совпадает)";
    dltEl.style.color = "var(--ink-soft)";
  } else {
    dltEl.textContent = formatCentsEUR(deltaCents, true);
    dltEl.style.color = deltaCents > 0 ? "var(--emerald)" : "var(--coral)";
  }
}

function renderReconcileModalState() {
  const metrics = computeFinancialMetrics(state.transactions, state.bills, state.savingsGoal, state.period, state.customFrom, state.customTo);
  const chkEl = document.getElementById("reconcileSavingsExcludedCheck");
  const lblEl = document.getElementById("reconcileSavingsExcludedLabel");
  if (chkEl) chkEl.checked = metrics.savingsExcluded;
  if (lblEl) {
    lblEl.textContent = `Накопления цикла ${formatShortDateRu(metrics.cycle.cycleStart)}–${formatShortDateRu(metrics.cycle.cycleEnd)} уже исключены из этого остатка`;
  }

  const lastBox = document.getElementById("reconcileLastAdjBox");
  const lastText = document.getElementById("reconcileLastAdjText");
  if (lastBox && lastText) {
    if (metrics.lastAdjustment) {
      const adj = metrics.lastAdjustment;
      lastText.innerHTML = `Последняя сверка (${escapeHtml(formatShortDateRu(adj.date))}): <strong class="sensitive-num">${formatCentsEUR(adj.deltaCents, true)}</strong>`;
      lastBox.classList.remove("hidden");
    } else {
      lastBox.classList.add("hidden");
    }
  }
  updateReconcilePreview();
}

function openReconcileModal() {
  triggerHaptic("light");
  state.pendingReconcileExternalId = null;
  const errEl = document.getElementById("reconcileError");
  if (errEl) errEl.classList.add("hidden");
  const inputEl = document.getElementById("reconcileActualInput");
  if (inputEl) inputEl.value = "";
  renderReconcileModalState();
  document.getElementById("reconcileModal")?.classList.remove("hidden");
  inputEl?.focus();
}

function executeUndoLastReconcile() {
  if (state.mutationInFlight) return;
  const metrics = computeFinancialMetrics(state.transactions, state.bills, state.savingsGoal, state.period, state.customFrom, state.customTo);
  const lastAdj = metrics.lastAdjustment;
  if (!lastAdj) {
    showToast("Нет корректировки баланса для отмены");
    return;
  }

  askNativeConfirm("Отменить последнюю сверку баланса?", async () => {
    if (state.mutationInFlight) return;
    triggerHaptic("medium");
    if (!state.apiUrl) {
      state.demoAdjustments.pop();
      saveDemoAdjustments();
      renderAll();
      if (!document.getElementById("reconcileModal")?.classList.contains("hidden")) {
        renderReconcileModalState();
      }
      showToast("Последняя сверка отменена (DEMO)");
      return;
    }

    if (!hasTelegramAuth()) {
      markSyncFailure("Нужен вход через Telegram");
      showToast("В режиме LIVE нужен вход через Telegram");
      return;
    }

    state.mutationInFlight = true;
    const undoPopoverBtn = document.getElementById("undoLastReconcileBtn");
    const undoModalBtn = document.getElementById("reconcileUndoInsideBtn");
    if (undoPopoverBtn) undoPopoverBtn.disabled = true;
    if (undoModalBtn) undoModalBtn.disabled = true;
    try {
      const todayIso = getTodayVilniusIso();
      const res = await apiCallN8n("balance_reconcile_undo", { id: lastAdj.id, date: todayIso }, { returnError: true });
      if (!res || !res.ok) {
        markSyncFailure(res?.error);
        showToast(`Ошибка отмены сверки: ${res?.error || "нет связи"}`);
        return;
      }
      if (res.balanceState) applyServerBalanceState(res.balanceState);
      if (res.planner) applyServerPlanner(res.planner, todayIso);
      markSyncSuccess();
      renderAll();
      if (!document.getElementById("reconcileModal")?.classList.contains("hidden")) {
        renderReconcileModalState();
      }
      showToast("Последняя сверка отменена");
    } finally {
      state.mutationInFlight = false;
      if (undoPopoverBtn) undoPopoverBtn.disabled = false;
      if (undoModalBtn) undoModalBtn.disabled = false;
    }
  });
}

// Интерактивный симулятор покупок «Что если?» (строго фронтенд, без списаний и сетевых запросов)
function parseWhatIfPurchaseInput(raw) {
  const normalized = String(raw ?? "").trim().replace(/\s+/g, "");
  if (!normalized) {
    return { ok: false, empty: true, error: "" };
  }
  if (normalized.startsWith("-")) {
    return { ok: false, empty: false, error: "Укажи положительную сумму больше €0" };
  }
  const unsigned = normalized.startsWith("+") ? normalized.slice(1) : normalized;
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(unsigned)) {
    return { ok: false, empty: false, error: "Введи корректную сумму числом" };
  }
  const dotStr = unsigned.replace(",", ".");
  const parts = dotStr.split(".");
  if (parts.length === 2 && parts[1].length > 2) {
    return { ok: false, empty: false, error: "Укажи до двух знаков после запятой (например, 12.50)" };
  }
  const num = Number(dotStr);
  if (!Number.isFinite(num) || num > 100000000) {
    return { ok: false, empty: false, error: "Укажи корректную сумму" };
  }
  const cents = Math.round(num * 100);
  if (!Number.isFinite(cents) || cents <= 0) {
    return { ok: false, empty: false, error: "Сумма покупки должна быть больше €0.00" };
  }
  return {
    ok: true,
    empty: false,
    cents,
    value: Number((cents / 100).toFixed(2)),
    formattedForInput: (cents / 100).toFixed(2)
  };
}

function hasReliableWhatIfData(metrics) {
  if (!metrics || !metrics.cycle) return false;
  if (!Number.isFinite(metrics.balanceCents) || !Number.isFinite(metrics.availableCents)) return false;
  const remDays = Number(metrics.remainingDays ?? metrics.cycle.remainingDays);
  if (!Number.isFinite(remDays) || remDays < 1) return false;
  if (state.apiUrl) {
    if (!hasTelegramAuth()) return false;
    if (!state.serverBalanceState) return false;
  }
  return true;
}

function assessWhatIfPurchase(sim) {
  const {
    purchaseCents,
    balanceCents,
    availableCents,
    dailyAfterCents,
    dailyReductionCents,
    availableAfterCents,
    existingDeficitCents,
    additionalDeficitCents
  } = sim;

  // 1. В первую очередь проверяем нехватку общего баланса
  if (purchaseCents > balanceCents) {
    const shortageCents = purchaseCents - balanceCents;
    const amtText = formatCentsEUR(shortageCents);
    return {
      toneClass: "status-red",
      label: "Недостаточно средств",
      text: `По текущему балансу не хватает ${amtText} (оценка по записям PULSE).`,
      html: `По текущему балансу не хватает <span class="sensitive-num">${escapeHtml(amtText)}</span> (оценка по записям PULSE).`
    };
  }

  // 2. Выход за свободный бюджет (при положительном или уже дефицитном остатке; без деления на <= 0)
  if (availableCents <= 0 || purchaseCents > availableCents) {
    if (existingDeficitCents > 0) {
      const exText = formatCentsEUR(existingDeficitCents);
      const addText = formatCentsEUR(additionalDeficitCents);
      return {
        toneClass: "status-red",
        label: "Выход за бюджет",
        text: `Дефицит уже ${exText}, покупка добавит ещё ${addText} сверх резервов. Оценка по записям PULSE.`,
        html: `Дефицит уже <span class="sensitive-num">${escapeHtml(exText)}</span>, покупка добавит ещё <span class="sensitive-num">${escapeHtml(addText)}</span> сверх резервов. Оценка по записям PULSE.`
      };
    }
    const addText = formatCentsEUR(additionalDeficitCents);
    return {
      toneClass: "status-red",
      label: "Выход за бюджет",
      text: `Для покупки потребуется ${addText} из зарезервированных средств (оценка по записям PULSE).`,
      html: `Для покупки потребуется <span class="sensitive-num">${escapeHtml(addText)}</span> из зарезервированных средств (оценка по записям PULSE).`
    };
  }

  // Безопасное вычисление доли от положительного свободного остатка
  const ratio = purchaseCents / availableCents;

  // 3. Зелёный: <= 25% свободного остатка
  if (ratio <= WHATIF_THRESHOLDS.GREEN_MAX_PCT) {
    const dailyText = formatCentsEUR(dailyAfterCents);
    return {
      toneClass: "status-green",
      label: "В пределах бюджета",
      text: `После покупки останется ${dailyText} в день. Резервы сохраняются (оценка по записям PULSE).`,
      html: `После покупки останется <span class="sensitive-num">${escapeHtml(dailyText)}</span> в день. Резервы сохраняются (оценка по записям PULSE).`
    };
  }

  // 4. Жёлтый: > 25% и <= 60%
  if (ratio <= WHATIF_THRESHOLDS.YELLOW_MAX_PCT) {
    const redText = formatCentsEUR(dailyReductionCents);
    const deltaPart = dailyReductionCents > 0
      ? `Дневной бюджет уменьшится на ${redText}. `
      : "";
    const deltaHtml = dailyReductionCents > 0
      ? `Дневной бюджет уменьшится на <span class="sensitive-num">${escapeHtml(redText)}</span>. `
      : "";
    return {
      toneClass: "status-yellow",
      label: "Заметная нагрузка",
      text: `${deltaPart}Счета и накопления сохраняются (оценка по записям PULSE).`,
      html: `${deltaHtml}Счета и накопления сохраняются (оценка по записям PULSE).`
    };
  }

  // 5. Оранжевый: > 60% и <= 100%
  if (availableAfterCents === 0) {
    return {
      toneClass: "status-orange",
      label: "Крупная покупка",
      text: "Покупка израсходует весь свободный бюджет (оценка по записям PULSE).",
      html: "Покупка израсходует весь свободный бюджет (оценка по записям PULSE)."
    };
  }
  const dailyText = formatCentsEUR(dailyAfterCents);
  return {
    toneClass: "status-orange",
    label: "Крупная покупка",
    text: `До зарплаты останется только ${dailyText} в день (оценка по записям PULSE).`,
    html: `До зарплаты останется только <span class="sensitive-num">${escapeHtml(dailyText)}</span> в день (оценка по записям PULSE).`
  };
}

function computeWhatIfSimulation(metrics, purchaseCents) {
  if (!metrics || !Number.isFinite(purchaseCents) || purchaseCents <= 0) return null;
  const balanceCents = Math.trunc(Number(metrics.balanceCents));
  const availableCents = Math.trunc(Number(metrics.availableCents));
  const dailySafeCents = Math.trunc(Number(metrics.dailySafeCents));
  const remainingDays = Math.trunc(Number(metrics.remainingDays));
  const unpaidBillsCents = Math.trunc(Number(metrics.unpaidBillsCents || 0));
  const effectiveSavingsCents = Math.trunc(Number(metrics.effectiveSavingsCents || 0));
  const savingsExcluded = Boolean(metrics.savingsExcluded);

  if (
    !Number.isFinite(balanceCents) ||
    !Number.isFinite(availableCents) ||
    !Number.isFinite(dailySafeCents) ||
    !Number.isFinite(remainingDays) ||
    remainingDays < 1
  ) {
    return null;
  }

  const balanceAfterCents = balanceCents - purchaseCents;
  const availableAfterCents = availableCents - purchaseCents;
  const dailyAfterCents = Math.max(0, Math.floor(availableAfterCents / remainingDays));
  const dailyReductionCents = dailySafeCents - dailyAfterCents;
  const deficitAfterCents = Math.max(0, -availableAfterCents);
  const existingDeficitCents = Math.max(0, -availableCents);
  const additionalDeficitCents = deficitAfterCents - existingDeficitCents;

  const base = {
    purchaseCents,
    balanceCents,
    availableCents,
    dailySafeCents,
    remainingDays,
    unpaidBillsCents,
    effectiveSavingsCents,
    savingsExcluded,
    balanceAfterCents,
    availableAfterCents,
    dailyAfterCents,
    dailyReductionCents,
    deficitAfterCents,
    existingDeficitCents,
    additionalDeficitCents
  };

  return {
    ...base,
    assessment: assessWhatIfPurchase(base)
  };
}

function updateWhatIfQuickChipsHighlight(rawValue) {
  const parsed = parseWhatIfPurchaseInput(rawValue);
  document.querySelectorAll("#whatIfQuickAmounts .whatif-chip").forEach((chip) => {
    const chipCents = Math.round(Number(chip.getAttribute("data-whatif-amt") || 0) * 100);
    const isMatch = parsed.ok && parsed.cents === chipCents;
    chip.classList.toggle("active", isMatch);
  });
}

function resetWhatIfTempState() {
  const inputEl = document.getElementById("whatIfAmountInput");
  if (inputEl) inputEl.value = "";
  const errEl = document.getElementById("whatIfInputError");
  if (errEl) {
    errEl.textContent = "";
    errEl.classList.add("hidden");
  }
  const buyBtn = document.getElementById("whatIfBuyBtn");
  if (buyBtn) buyBtn.disabled = true;
  document.querySelectorAll("#whatIfQuickAmounts .whatif-chip").forEach((chip) => {
    chip.classList.remove("active");
  });
}

function renderWhatIfSimulation() {
  const inputEl = document.getElementById("whatIfAmountInput");
  const errEl = document.getElementById("whatIfInputError");
  const unavailBox = document.getElementById("whatIfUnavailableBox");
  const resultsSec = document.getElementById("whatIfResultsSection");
  const dailyBeforeEl = document.getElementById("whatIfDailyBefore");
  const dailyArrowEl = document.getElementById("whatIfDailyArrow");
  const dailyAfterEl = document.getElementById("whatIfDailyAfter");
  const dailyDeltaEl = document.getElementById("whatIfDailyDelta");
  const balAfterEl = document.getElementById("whatIfBalanceAfter");
  const availAfterEl = document.getElementById("whatIfAvailableAfter");
  const daysLeftEl = document.getElementById("whatIfDaysLeft");
  const statusBox = document.getElementById("whatIfStatusBox");
  const statusLabelEl = document.getElementById("whatIfStatusLabel");
  const statusTextEl = document.getElementById("whatIfStatusText");
  const buyBtn = document.getElementById("whatIfBuyBtn");

  if (!inputEl || !resultsSec || !buyBtn) return;

  const metrics = state.lastHomeMetrics || computeFinancialMetrics(
    state.transactions,
    state.bills,
    state.savingsGoal,
    state.period,
    state.customFrom,
    state.customTo
  );

  updateWhatIfQuickChipsHighlight(inputEl.value);

  if (!hasReliableWhatIfData(metrics)) {
    unavailBox?.classList.remove("hidden");
    resultsSec.classList.add("hidden");
    errEl?.classList.add("hidden");
    buyBtn.disabled = true;
    return;
  }

  unavailBox?.classList.add("hidden");
  resultsSec.classList.remove("hidden");

  const parsed = parseWhatIfPurchaseInput(inputEl.value);
  if (parsed.empty) {
    errEl?.classList.add("hidden");
    if (dailyBeforeEl) dailyBeforeEl.textContent = formatCentsEUR(metrics.dailySafeCents);
    dailyArrowEl?.classList.add("hidden");
    if (dailyAfterEl) dailyAfterEl.textContent = "";
    if (dailyDeltaEl) dailyDeltaEl.textContent = "Введи стоимость покупки или выбери сумму выше";
    if (balAfterEl) balAfterEl.textContent = formatCentsEUR(metrics.balanceCents);
    if (availAfterEl) availAfterEl.textContent = formatCentsEUR(metrics.availableCents);
    if (daysLeftEl) daysLeftEl.textContent = pluralDaysRu(metrics.remainingDays);
    if (statusBox) {
      statusBox.className = "whatif-status-box neutral hidden";
    }
    buyBtn.disabled = true;
    return;
  }

  if (!parsed.ok) {
    if (errEl) {
      errEl.textContent = parsed.error;
      errEl.classList.remove("hidden");
    }
    if (dailyBeforeEl) dailyBeforeEl.textContent = formatCentsEUR(metrics.dailySafeCents);
    dailyArrowEl?.classList.add("hidden");
    if (dailyAfterEl) dailyAfterEl.textContent = "";
    if (dailyDeltaEl) dailyDeltaEl.textContent = "Исправь сумму для расчёта";
    if (balAfterEl) balAfterEl.textContent = formatCentsEUR(metrics.balanceCents);
    if (availAfterEl) availAfterEl.textContent = formatCentsEUR(metrics.availableCents);
    if (daysLeftEl) daysLeftEl.textContent = pluralDaysRu(metrics.remainingDays);
    if (statusBox) {
      statusBox.className = "whatif-status-box neutral hidden";
    }
    buyBtn.disabled = true;
    return;
  }

  errEl?.classList.add("hidden");
  const sim = computeWhatIfSimulation(metrics, parsed.cents);
  if (!sim) {
    buyBtn.disabled = true;
    return;
  }

  if (dailyBeforeEl) dailyBeforeEl.textContent = formatCentsEUR(sim.dailySafeCents);
  dailyArrowEl?.classList.remove("hidden");
  if (dailyAfterEl) dailyAfterEl.textContent = formatCentsEUR(sim.dailyAfterCents);

  if (dailyDeltaEl) {
    if (sim.dailyReductionCents > 0) {
      dailyDeltaEl.innerHTML = `На <span class="sensitive-num">${formatCentsEUR(sim.dailyReductionCents)}</span> меньше в день`;
    } else {
      dailyDeltaEl.textContent = "Дневной бюджет не изменится";
    }
  }

  if (balAfterEl) balAfterEl.textContent = formatCentsEUR(sim.balanceAfterCents);
  if (availAfterEl) availAfterEl.textContent = formatCentsEUR(sim.availableAfterCents);
  if (daysLeftEl) daysLeftEl.textContent = pluralDaysRu(sim.remainingDays);

  if (statusBox && statusLabelEl && statusTextEl) {
    statusBox.className = `whatif-status-box ${sim.assessment.toneClass}`;
    statusLabelEl.textContent = sim.assessment.label;
    statusTextEl.innerHTML = sim.assessment.html || escapeHtml(sim.assessment.text);
  }

  buyBtn.disabled = false;
}

function refreshOpenWhatIfModal() {
  const modal = document.getElementById("whatIfModal");
  if (modal && !modal.classList.contains("hidden")) {
    renderWhatIfSimulation();
  }
}

function openWhatIfModal() {
  triggerHaptic("light");
  const vaultInfoPopover = document.getElementById("vaultInfoPopover");
  const vaultInfoBtn = document.getElementById("vaultInfoToggleBtn");
  if (vaultInfoPopover) vaultInfoPopover.classList.add("hidden");
  if (vaultInfoBtn) vaultInfoBtn.setAttribute("aria-expanded", "false");

  closeAllSheets();
  resetWhatIfTempState();
  renderWhatIfSimulation();
  document.getElementById("whatIfModal")?.classList.remove("hidden");
  syncTelegramBackButton();
  setTimeout(() => {
    document.getElementById("whatIfAmountInput")?.focus();
  }, 50);
}

function closeWhatIfModal() {
  document.getElementById("whatIfModal")?.classList.add("hidden");
  resetWhatIfTempState();
  syncTelegramBackButton();
}

// Шторка Совместных расходов 50/50
function renderSharedModal() {
  const sharedTx = state.transactions.filter((t) => t.category === "Совместные расходы");
  const refundsTx = state.transactions.filter((t) => t.category === "Возврат средств");

  const totalMyShare = sharedTx.reduce((a, b) => a + Number(b.amount), 0);
  const totalRefunded = refundsTx.reduce((a, b) => a + Number(b.amount), 0);
  const owedToMe = Math.max(0, Math.round((totalMyShare - totalRefunded) * 100) / 100);

  document.getElementById("sharedSettleSummaryBox").innerHTML = `
    <div>Твоя доля в общих покупках: <strong>€${totalMyShare.toFixed(2)}</strong></div>
    <div>Получено возвратов: <strong style="color:var(--emerald)">€${totalRefunded.toFixed(2)}</strong></div>
    <div style="margin-top:6px; font-size:14px;">
      Итог сверки: <strong style="color:${owedToMe > 0 ? "var(--emerald)" : "var(--ink)"}">
        ${owedToMe > 0 ? `Партнёр должен тебе €${owedToMe.toFixed(2)}` : "Никто никому не должен ✓"}
      </strong>
    </div>
  `;

  const listEl = document.getElementById("sharedTxListModal");
  if (sharedTx.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Нет совместных операций</div>`;
  } else {
    listEl.innerHTML = sharedTx.map(renderTxRowHTML).join("");
    bindTxItemClicks(listEl);
  }

  const settleBtn = document.getElementById("settleSharedRefundBtn");
  settleBtn.disabled = owedToMe <= 0 || state.mutationInFlight;
  settleBtn.style.opacity = owedToMe > 0 ? "1" : "0.5";
  if (owedToMe <= 0) {
    state.pendingRefundExternalId = null;
  } else if (!state.pendingRefundExternalId) {
    state.pendingRefundExternalId = generateAttemptExternalId("REFUND");
  }

  settleBtn.onclick = async () => {
    if (owedToMe <= 0 || state.mutationInFlight) return;
    triggerHaptic("medium");
    if (!state.pendingRefundExternalId) {
      state.pendingRefundExternalId = generateAttemptExternalId("REFUND");
    }
    state.mutationInFlight = true;
    settleBtn.disabled = true;
    try {
      const res = await executeServerCreate({
        externalId: state.pendingRefundExternalId,
        date: getTodayIsoLocal(),
        type: "income",
        amount: owedToMe,
        category: "Возврат средств",
        description: "Возврат за совместные покупки 50/50"
      });
      if (!res.ok) {
        showToast(`Ошибка записи возврата: ${res.error}`);
        return;
      }
      state.pendingRefundExternalId = null;
      renderSharedModal();
      showToast("Возврат доли записан");
    } finally {
      state.mutationInFlight = false;
      settleBtn.disabled = owedToMe <= 0;
    }
  };
}

function buildTextReport(txList, titleLabel) {
  let income = 0;
  let expense = 0;
  const catMap = new Map();

  for (const tx of txList) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") income += amt;
    else {
      expense += amt;
      catMap.set(tx.category, (catMap.get(tx.category) || 0) + amt);
    }
  }

  const net = income - expense;
  const afterSavings = net - state.savingsGoal;
  const sortedCats = [...catMap.entries()].sort((a, b) => b[1] - a[1]);

  const lines = [
    `📊 PULSE ОТЧЁТ (${titleLabel})`,
    `↑ Доходы: €${income.toFixed(2)}`,
    `↓ Расходы: €${expense.toFixed(2)}`,
    `💰 Итог (Д−Р): €${net.toFixed(2)}`,
    `🎯 Свободно после копилки: €${afterSavings.toFixed(2)}`,
    ``,
    `По категориям:`
  ];
  for (const [cat, amt] of sortedCats) {
    lines.push(`• ${cat}: €${amt.toFixed(2)}`);
  }
  return lines.join("\n");
}

// Разбор выписки Swedbank
function parseSwedbankCSV(csvText) {
  const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = splitCsvLine(lines[0], delimiter).map((h) => h.toLowerCase());

  const idxDate = headers.findIndex((h) => h.includes("data") || h.includes("дата") || h.includes("date"));
  const idxPayee = headers.findIndex((h) => h.includes("gavėjas") || h.includes("gavejas") || h.includes("получатель") || h.includes("payee"));
  const idxDetails = headers.findIndex((h) => h.includes("paaiškinimai") || h.includes("paaiskinimai") || h.includes("пояснения") || h.includes("details"));
  const idxAmount = headers.findIndex((h) => h.includes("suma") || h.includes("сумма") || h.includes("amount"));
  const idxDK = headers.findIndex((h) => h.includes("d/k") || h.includes("д/к"));
  const idxDoc = headers.findIndex((h) => h.includes("dokumento") || h.includes("документ") || h.includes("doc"));
  const idxRowType = headers.findIndex((h) => h.includes("tipas") || h.includes("тип"));

  const parsed = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.length < 4) continue;

    const rowType = idxRowType >= 0 ? cols[idxRowType] : "20";
    const details = idxDetails >= 0 ? cols[idxDetails] : "";
    const payee = idxPayee >= 0 ? cols[idxPayee] : "";
    const lowerDetails = details.toLowerCase();

    if (rowType === "10" || rowType === "82" || rowType === "86" || lowerDetails.includes("likutis") || lowerDetails.includes("apyvarta")) {
      continue;
    }

    const rawAmount = idxAmount >= 0 ? cols[idxAmount] : "0";
    const amount = Math.abs(Number(String(rawAmount).replace(",", ".")));
    if (!Number.isFinite(amount) || amount <= 0) continue;

    const dk = idxDK >= 0 ? cols[idxDK].toUpperCase() : "D";
    const isCredit = dk === "K" || dk === "C";
    const type = isCredit ? "income" : "expense";
    const dateStr = idxDate >= 0 && cols[idxDate] ? cols[idxDate].slice(0, 10) : getTodayIsoLocal();
    const rawDocNr = idxDoc >= 0 && cols[idxDoc] ? String(cols[idxDoc]).trim() : "";
    const extId = rawDocNr ? "SWED-" + rawDocNr : "";
    const localId = rawDocNr ? "swed-" + rawDocNr : `swed-noid-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`;

    const category = autoDetectLtCategory(payee, details, isCredit);
    const cleanDesc = [payee, details].filter(Boolean).join(" — ").replace(/PIRKIMAS KORTELE\s*\d+\*+\d+\s*/i, "").trim();

    parsed.push({
      id: localId,
      externalId: extId,
      date: dateStr,
      type,
      amount: Math.round(amount * 100) / 100,
      category,
      description: cleanDesc || "Swedbank"
    });
  }
  return parsed;
}

function splitCsvLine(line, delimiter) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else current += ch;
  }
  result.push(current.trim());
  return result;
}

function renderParsedSwedbankPreview() {
  const box = document.getElementById("bankImportResultBox");
  if (!state.parsedBankTx.length) {
    box.classList.add("hidden");
    return;
  }
  box.classList.remove("hidden");

  let inc = 0;
  let exp = 0;
  for (const tx of state.parsedBankTx) {
    if (tx.type === "income") inc += tx.amount;
    else exp += tx.amount;
  }

  document.getElementById("bankParsedSummary").innerHTML = `
    <span>Операций: ${state.parsedBankTx.length}</span>
    <span style="color:var(--emerald)">+${formatEUR(inc)}</span>
    <span style="color:var(--coral)">−${formatEUR(exp)}</span>
  `;

  const listEl = document.getElementById("bankParsedTxList");
  listEl.innerHTML = state.parsedBankTx
    .map((tx, idx) => {
      const cats = CATEGORIES[tx.type] || [];
      const optionsHtml = cats
        .map((c) => `<option value="${escapeHtml(c.name)}" ${c.name === tx.category ? "selected" : ""}>${c.icon} ${escapeHtml(c.name)}</option>`)
        .join("");

      return `
        <div class="tx-row">
          <div class="tx-left">
            <div class="tx-main">
              <div class="tx-title">${escapeHtml(tx.description)}</div>
              <select class="parsed-cat-select" data-parsed-idx="${idx}">${optionsHtml}</select>
            </div>
          </div>
          <div class="tx-val ${tx.type}">${tx.type === "income" ? "+" : "−"}${formatEUR(tx.amount)}</div>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".parsed-cat-select").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const index = Number(e.target.getAttribute("data-parsed-idx"));
      const item = state.parsedBankTx[index];
      if (item) {
        item.category = e.target.value;
        learnMerchantCategory(item.description, item.category);
      }
    });
  });
}

function renderCategoryChips() {
  const container = document.getElementById("categoryChips");
  const list = CATEGORIES[state.formType] || [];
  const isCustom = Boolean(state.selectedCategory && !list.some((c) => c.name === state.selectedCategory));

  const chipsHtml = list
    .map((c) => {
      const activeClass = !isCustom && c.name === state.selectedCategory ? "selected" : "";
      return `<button type="button" class="cat-chip ${activeClass}" data-cat="${escapeHtml(c.name)}">${c.icon} ${escapeHtml(c.name)}</button>`;
    })
    .join("");

  const customActiveClass = isCustom ? "selected" : "";
  container.innerHTML = chipsHtml + `<button type="button" class="cat-chip ${customActiveClass}" data-cat="__custom__">✨ Своя...</button>`;

  const customInput = document.getElementById("txCustomCategory");
  if (customInput) {
    customInput.classList.toggle("hidden", !isCustom);
    if (isCustom && state.selectedCategory !== "__custom__") {
      customInput.value = state.selectedCategory;
    }
    if (!customInput.dataset.bound) {
      customInput.dataset.bound = "1";
      customInput.addEventListener("input", () => {
        const val = customInput.value.trim();
        state.selectedCategory = val || "Своя категория";
        state.pendingFormExternalId = null;
      });
    }
  }

  container.querySelectorAll(".cat-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("light");
      state.pendingFormExternalId = null;
      const cat = btn.getAttribute("data-cat");
      if (cat === "__custom__") {
        if (customInput) {
          customInput.classList.remove("hidden");
          customInput.focus();
          const currentVal = customInput.value.trim();
          state.selectedCategory = currentVal || "Своя категория";
        }
      } else {
        state.selectedCategory = cat;
        if (customInput) customInput.classList.add("hidden");
      }
      renderCategoryChips();
    });
  });

  document.getElementById("splitBillGroup").classList.toggle("hidden", state.formType !== "expense");
}

function updateSplitPreview() {
  const hintEl = document.getElementById("splitPreviewHint");
  const raw = Number(String(document.getElementById("txAmount").value).replace(",", "."));
  if (state.formType !== "expense" || state.splitRatio === 1 || !Number.isFinite(raw) || raw <= 0) {
    hintEl.classList.add("hidden");
    return;
  }
  const myShare = Math.round(raw * state.splitRatio * 100) / 100;
  hintEl.textContent = `Твоя доля к записи: €${myShare.toFixed(2)} (из чека €${raw.toFixed(2)})`;
  hintEl.classList.remove("hidden");
}

function switchTab(targetId) {
  triggerHaptic("light");
  document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("active", el.id === targetId));
  document.querySelectorAll(".dock-item[data-target]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-target") === targetId);
  });
}

function openFormModal(type = "expense", editingTx = null) {
  triggerHaptic("medium");
  document.getElementById("formError").classList.add("hidden");
  state.pendingFormExternalId = null;
  if (editingTx) {
    state.editingTxId = editingTx.id;
    setFormType(editingTx.type);
    state.selectedCategory = editingTx.category;
    document.getElementById("formTitle").textContent = "Изменить операцию";
    document.getElementById("txAmount").value = editingTx.amount;
    document.getElementById("txDate").value = String(editingTx.date).slice(0, 10);
    document.getElementById("txDescription").value = editingTx.description || "";
  } else {
    state.editingTxId = null;
    setFormType(type);
    document.getElementById("formTitle").textContent = "Новая операция";
    document.getElementById("txAmount").value = "";
    document.getElementById("txDate").value = getTodayIsoLocal();
    document.getElementById("txDescription").value = "";
  }
  state.splitRatio = 1;
  document.querySelectorAll(".s-pill").forEach((p) => {
    p.classList.toggle("active", Number(p.getAttribute("data-split")) === 1);
  });
  renderCategoryChips();
  updateSplitPreview();
  document.getElementById("txFormModal").classList.remove("hidden");
}

function openTxDetailModal(id) {
  const tx = state.transactions.find((item) => String(item.id) === String(id));
  if (!tx) return;
  state.selectedTxId = tx.id;
  state.pendingDupExternalId = null;
  const isIncome = tx.type === "income";
  const meta = getCategoryMeta(tx.type, tx.category);

  document.getElementById("txDetailBody").innerHTML = `
    <div class="detail-row"><span>Сумма</span><span style="color:${isIncome ? "var(--emerald)" : "var(--ink)"}">${isIncome ? "+" : "−"}${formatEUR(tx.amount)}</span></div>
    <div class="detail-row"><span>Категория</span><span>${meta.icon} ${escapeHtml(tx.category)}</span></div>
    <div class="detail-row"><span>Дата</span><span>${escapeHtml(String(tx.date).slice(0, 10))}</span></div>
    <div class="detail-row"><span>Описание</span><span>${escapeHtml(tx.description || "—")}</span></div>
  `;
  document.getElementById("txDetailModal").classList.remove("hidden");
}

function formatHumanDayLabel(dateStr) {
  const today = getTodayIsoLocal();
  const yestDate = getTodayIsoLocal(new Date(Date.now() - 86400000));
  if (dateStr === today) return "Сегодня";
  if (dateStr === yestDate) return "Вчера";

  const parts = String(dateStr).split("-");
  if (parts.length !== 3) return dateStr;
  const months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]}`;
}

function escapeHtml(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function exportTransactionsToCSV() {
  const rows = [["date", "type", "amount", "category", "description"].join(";")];
  for (const tx of sortByDateDesc(state.transactions)) {
    rows.push([tx.date, tx.type, Number(tx.amount).toFixed(2), `"${tx.category}"`, `"${tx.description || ""}"`].join(";"));
  }
  const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pulse_finance_${getTodayIsoLocal()}.csv`;
  a.click();
}

function initEvents() {
  // Док-навигация
  document.querySelectorAll(".dock-item[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-target")));
  });

  // Кнопка приватности (скрытие сумм)
  document.getElementById("privacyToggleBtn").addEventListener("click", () => {
    triggerHaptic("light");
    state.privacyMasked = !state.privacyMasked;
    localStorage.setItem(STORAGE_KEY_PRIVACY, state.privacyMasked ? "1" : "0");
    document.body.classList.toggle("privacy-masked", state.privacyMasked);
  });

  // Всплывающая панель пояснений по кнопке ⓘ в главной карточке
  const vaultInfoBtn = document.getElementById("vaultInfoToggleBtn");
  const vaultInfoPopover = document.getElementById("vaultInfoPopover");
  const vaultInfoCloseBtn = document.getElementById("vaultInfoCloseBtn");
  const setVaultPopoverOpen = (open) => {
    if (!vaultInfoPopover || !vaultInfoBtn) return;
    vaultInfoPopover.classList.toggle("hidden", !open);
    vaultInfoBtn.setAttribute("aria-expanded", open ? "true" : "false");
  };
  vaultInfoBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerHaptic("light");
    const isHidden = vaultInfoPopover?.classList.contains("hidden");
    setVaultPopoverOpen(Boolean(isHidden));
  });
  vaultInfoCloseBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerHaptic("light");
    setVaultPopoverOpen(false);
  });
  document.addEventListener("click", (e) => {
    if (!vaultInfoPopover || vaultInfoPopover.classList.contains("hidden")) return;
    if (!vaultInfoPopover.contains(e.target) && e.target !== vaultInfoBtn) {
      setVaultPopoverOpen(false);
    }
  });

  // Сверка баланса (кнопки внутри панели ⓘ и шторка #reconcileModal)
  document.getElementById("openReconcileModalBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    setVaultPopoverOpen(false);
    openReconcileModal();
  });
  document.getElementById("undoLastReconcileBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    setVaultPopoverOpen(false);
    executeUndoLastReconcile();
  });
  const closeReconcileModal = () => {
    document.getElementById("reconcileModal")?.classList.add("hidden");
  };
  document.getElementById("closeReconcileModalBtn")?.addEventListener("click", closeReconcileModal);
  document.getElementById("cancelReconcileBtn")?.addEventListener("click", closeReconcileModal);
  document.getElementById("reconcileUndoInsideBtn")?.addEventListener("click", executeUndoLastReconcile);

  // Симулятор покупок «Что если?»
  const whatIfBackdrop = document.getElementById("whatIfModal");
  const whatIfInput = document.getElementById("whatIfAmountInput");
  document.getElementById("openWhatIfBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    openWhatIfModal();
  });
  document.getElementById("closeWhatIfModalBtn")?.addEventListener("click", () => {
    triggerHaptic("light");
    closeWhatIfModal();
  });
  whatIfBackdrop?.addEventListener("click", (e) => {
    if (e.target === whatIfBackdrop) {
      triggerHaptic("light");
      closeWhatIfModal();
    }
  });
  whatIfInput?.addEventListener("input", () => {
    renderWhatIfSimulation();
  });
  whatIfInput?.addEventListener("focus", () => {
    setTimeout(() => {
      whatIfInput.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 150);
  });
  document.querySelectorAll("#whatIfQuickAmounts .whatif-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      triggerHaptic("light");
      const amtVal = chip.getAttribute("data-whatif-amt") || "";
      if (whatIfInput) {
        whatIfInput.value = amtVal;
      }
      renderWhatIfSimulation();
    });
  });
  document.getElementById("whatIfBuyBtn")?.addEventListener("click", () => {
    const parsed = parseWhatIfPurchaseInput(whatIfInput?.value || "");
    if (!parsed.ok) return;
    const metrics = state.lastHomeMetrics;
    if (!hasReliableWhatIfData(metrics)) return;
    const amountForForm = parsed.formattedForInput;
    closeWhatIfModal();
    openFormModal("expense");
    const txAmountEl = document.getElementById("txAmount");
    if (txAmountEl) {
      txAmountEl.value = amountForForm;
    }
    updateSplitPreview();
  });
  document.getElementById("reconcileActualInput")?.addEventListener("input", () => {
    state.pendingReconcileExternalId = null;
    updateReconcilePreview();
  });
  document.getElementById("reconcileForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.mutationInFlight) return;
    const errEl = document.getElementById("reconcileError");
    const submitBtn = document.getElementById("confirmReconcileBtn");
    errEl?.classList.add("hidden");

    const rawInput = document.getElementById("reconcileActualInput")?.value || "";
    const parsed = parseSignedMoneyInput(rawInput);
    if (!parsed) {
      if (errEl) {
        errEl.textContent = "Введи фактический остаток числом (например, 420 или 420,50)";
        errEl.classList.remove("hidden");
      }
      return;
    }

    const savingsExcluded = Boolean(document.getElementById("reconcileSavingsExcludedCheck")?.checked);
    const cycle = getPayCycleInfo();
    const metrics = computeFinancialMetrics(state.transactions, state.bills, state.savingsGoal, state.period, state.customFrom, state.customTo);

    if (!state.apiUrl) {
      state.demoCycleSavingsExcluded[cycle.cycleKey] = savingsExcluded;
      state.savingsExcludedForCycle = savingsExcluded;
      saveDemoCycleSavings();

      const deltaCents = parsed.cents - metrics.balanceCents;
      if (deltaCents !== 0) {
        state.demoAdjustments.push({
          id: "adj-" + Date.now(),
          date: cycle.today,
          deltaCents,
          delta: Number((deltaCents / 100).toFixed(2)),
          targetBalanceCents: parsed.cents,
          previousBalanceCents: metrics.balanceCents,
          cycleKey: cycle.cycleKey,
          externalId: generateAttemptExternalId("DEMO-REC")
        });
        saveDemoAdjustments();
      }
      triggerHaptic("medium");
      closeReconcileModal();
      renderAll();
      showToast(deltaCents === 0 ? "Баланс уже совпадает (DEMO)" : "Баланс сверен (DEMO)");
      return;
    }

    if (!hasTelegramAuth()) {
      markSyncFailure("Нужен вход через Telegram");
      if (errEl) {
        errEl.textContent = "В режиме LIVE нужен вход через Telegram (или переключи на DEMO)";
        errEl.classList.remove("hidden");
      }
      return;
    }

    if (!state.pendingReconcileExternalId) {
      state.pendingReconcileExternalId = generateAttemptExternalId("REC");
    }

    state.mutationInFlight = true;
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await apiCallN8n("balance_reconcile", {
        actualBalance: parsed.value,
        date: cycle.today,
        externalId: state.pendingReconcileExternalId,
        savingsExcluded
      }, { returnError: true });

      if (!res || !res.ok) {
        markSyncFailure(res?.error);
        if (errEl) {
          errEl.textContent = `Ошибка сверки: ${res?.error || "нет связи с сервером"}`;
          errEl.classList.remove("hidden");
        }
        return;
      }

      state.pendingReconcileExternalId = null;
      if (res.balanceState) applyServerBalanceState(res.balanceState);
      if (res.planner) applyServerPlanner(res.planner, cycle.today);
      markSyncSuccess();
      triggerHaptic("medium");
      closeReconcileModal();
      renderAll();
      showToast(res.unchanged ? "Баланс уже совпадает" : "Баланс сверен и сохранён в D1");
    } finally {
      state.mutationInFlight = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // Умная строка ввода одной фразой (на главном экране)
  const smartInput = document.getElementById("smartQuickTextInput");
  const smartPreview = document.getElementById("smartParsePreview");
  const smartSendBtn = document.getElementById("smartQuickSendBtn");
  const updateSmartPreview = () => {
    const rawTrimmed = String(smartInput.value || "").trim();
    if (rawTrimmed !== state.pendingSmartInputKey) {
      state.pendingSmartExternalId = null;
      state.pendingSmartInputKey = rawTrimmed;
    }
    const parsed = parseSmartQuickInput(rawTrimmed);
    if (!parsed) {
      smartPreview.classList.add("hidden");
      return;
    }
    const meta = getCategoryMeta(parsed.type, parsed.category);
    const sign = parsed.type === "income" ? "+" : "−";
    const color = parsed.type === "income" ? "var(--emerald)" : "var(--ink)";
    smartPreview.innerHTML = `
      <span>${meta.icon} <strong>${escapeHtml(parsed.category)}</strong> • ${escapeHtml(parsed.description)}</span>
      <strong style="color:${color}">${sign}${formatEUR(parsed.amount)}</strong>
    `;
    smartPreview.classList.remove("hidden");
  };
  const submitSmartQuickInput = async () => {
    if (state.mutationInFlight) return;
    const rawTrimmed = String(smartInput.value || "").trim();
    const parsed = parseSmartQuickInput(rawTrimmed);
    if (!parsed) return;
    if (state.apiUrl && !hasTelegramAuth()) {
      markSyncFailure("Нужен вход через Telegram");
      showToast("В режиме LIVE нужен вход через Telegram (или включи DEMO)");
      return;
    }
    if (rawTrimmed !== state.pendingSmartInputKey || !state.pendingSmartExternalId) {
      state.pendingSmartInputKey = rawTrimmed;
      state.pendingSmartExternalId = generateAttemptExternalId("SMART");
    }

    triggerHaptic("medium");
    state.mutationInFlight = true;
    if (smartSendBtn) smartSendBtn.disabled = true;
    try {
      const res = await executeServerCreate({
        externalId: state.pendingSmartExternalId,
        date: parsed.date,
        type: parsed.type,
        amount: parsed.amount,
        category: parsed.category,
        description: parsed.description
      });
      if (!res.ok) {
        showToast(`Ошибка записи: ${res.error}`);
        return;
      }
      state.pendingSmartExternalId = null;
      state.pendingSmartInputKey = "";
      smartInput.value = "";
      smartPreview.classList.add("hidden");
      showToast(`Записано: ${parsed.category} • €${parsed.amount.toFixed(2)}`);
    } finally {
      state.mutationInFlight = false;
      if (smartSendBtn) smartSendBtn.disabled = false;
    }
  };
  smartInput?.addEventListener("input", updateSmartPreview);
  smartInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitSmartQuickInput();
    }
  });
  smartSendBtn?.addEventListener("click", submitSmartQuickInput);

  // Шторка создания операции
  document.getElementById("fabAddBtn").addEventListener("click", () => openFormModal("expense"));
  document.getElementById("quickAddExpenseBtn").addEventListener("click", () => openFormModal("expense"));
  document.getElementById("quickAddIncomeBtn").addEventListener("click", () => openFormModal("income"));
  document.getElementById("closeFormModalBtn").addEventListener("click", () => {
    document.getElementById("txFormModal").classList.add("hidden");
  });

  // Сброс ключа идемпотентности при изменении полей формы
  ["txAmount", "txDate", "txDescription"].forEach((fieldId) => {
    document.getElementById(fieldId)?.addEventListener("input", () => {
      state.pendingFormExternalId = null;
    });
  });

  // Быстрые купюры +€5 / +€10 / +€25 / +€50
  document.querySelectorAll(".add-amt-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("light");
      state.pendingFormExternalId = null;
      const addVal = Number(btn.getAttribute("data-add") || 0);
      const inputEl = document.getElementById("txAmount");
      const current = Number(String(inputEl.value).replace(",", ".")) || 0;
      inputEl.value = (current + addVal).toFixed(2).replace(/\.00$/, "");
      updateSplitPreview();
    });
  });

  // Шторка Swedbank
  const openBankModal = () => {
    triggerHaptic("light");
    document.getElementById("bankModal").classList.remove("hidden");
  };
  document.getElementById("quickImportBankBtn").addEventListener("click", openBankModal);
  document.getElementById("navBankBtn").addEventListener("click", openBankModal);
  document.getElementById("closeBankModalBtn").addEventListener("click", () => {
    document.getElementById("bankModal").classList.add("hidden");
  });

  // Шторка Плана накоплений
  document.getElementById("openGoalsModalBtn").addEventListener("click", () => {
    triggerHaptic("light");
    renderGoalsModal();
    document.getElementById("goalsModal").classList.remove("hidden");
  });
  document.getElementById("closeGoalsModalBtn").addEventListener("click", () => {
    document.getElementById("goalsModal").classList.add("hidden");
  });
  const saveGoalBtn = document.getElementById("saveSavingsGoalBtn");
  saveGoalBtn.addEventListener("click", async () => {
    if (state.mutationInFlight) return;
    const errEl = document.getElementById("goalsFormError");
    errEl?.classList.add("hidden");
    const rawStr = String(document.getElementById("monthlySavingsInput").value || "").trim();
    const val = rawStr && !rawStr.startsWith("-") ? Number(rawStr.replace(",", ".")) : NaN;
    if (!Number.isFinite(val) || val < 0 || val > 100000000) {
      if (errEl) {
        errEl.textContent = "Укажи сумму от €0 и выше";
        errEl.classList.remove("hidden");
      }
      return;
    }
    const rounded = Math.round(val * 100) / 100;

    if (!state.apiUrl) {
      state.savingsGoal = rounded;
      localStorage.setItem(STORAGE_KEY_SAVINGS, String(rounded));
      renderAll();
      document.getElementById("goalsModal").classList.add("hidden");
      showToast(rounded === 0 ? "План накоплений отключён (DEMO)" : "План накоплений сохранён (DEMO)");
      return;
    }

    if (!hasTelegramAuth()) {
      if (errEl) {
        errEl.textContent = "В режиме LIVE нужен вход через Telegram (или переключи на DEMO)";
        errEl.classList.remove("hidden");
      }
      return;
    }

    state.mutationInFlight = true;
    saveGoalBtn.disabled = true;
    try {
      const todayIso = getTodayVilniusIso();
      const res = await apiCallN8n("savings_goal_set", { monthlySavingsGoal: rounded, date: todayIso, yearMonth: todayIso.slice(0, 7) }, { returnError: true });
      if (!res || !res.ok) {
        markSyncFailure(res?.error);
        if (errEl) {
          errEl.textContent = `Ошибка сохранения: ${res?.error || "нет связи с D1"}`;
          errEl.classList.remove("hidden");
        }
        return;
      }
      applyServerPlanner(res.planner, todayIso);
      markSyncSuccess();
      renderAll();
      document.getElementById("goalsModal").classList.add("hidden");
      showToast(rounded === 0 ? "План накоплений отключён (€0)" : "План накоплений сохранён в D1");
    } finally {
      state.mutationInFlight = false;
      saveGoalBtn.disabled = false;
    }
  });

  // Отметка «накопления текущего цикла уже отложены» (защита от двойного резервирования)
  const cycleSavCheck = document.getElementById("cycleSavingsExcludedCheck");
  cycleSavCheck?.addEventListener("change", async () => {
    const errEl = document.getElementById("goalsFormError");
    errEl?.classList.add("hidden");
    const nextVal = Boolean(cycleSavCheck.checked);
    const cycle = getPayCycleInfo();

    if (!state.apiUrl) {
      state.demoCycleSavingsExcluded[cycle.cycleKey] = nextVal;
      state.savingsExcludedForCycle = nextVal;
      saveDemoCycleSavings();
      renderAll();
      showToast(nextVal ? "Резерв накоплений этого цикла учтён" : "Резерв накоплений этого цикла снова активен");
      return;
    }

    if (state.mutationInFlight) {
      cycleSavCheck.checked = !nextVal;
      return;
    }
    if (!hasTelegramAuth()) {
      cycleSavCheck.checked = !nextVal;
      if (errEl) {
        errEl.textContent = "В режиме LIVE нужен вход через Telegram";
        errEl.classList.remove("hidden");
      }
      return;
    }

    state.mutationInFlight = true;
    cycleSavCheck.disabled = true;
    try {
      const res = await apiCallN8n("cycle_savings_set", {
        savingsExcluded: nextVal,
        date: cycle.today,
        cycleKey: cycle.cycleKey
      }, { returnError: true });
      if (!res || !res.ok) {
        cycleSavCheck.checked = !nextVal;
        markSyncFailure(res?.error);
        if (errEl) {
          errEl.textContent = `Ошибка сохранения: ${res?.error || "нет связи с D1"}`;
          errEl.classList.remove("hidden");
        }
        return;
      }
      if (res.planner) applyServerPlanner(res.planner, cycle.today);
      if (res.balanceState) applyServerBalanceState(res.balanceState);
      markSyncSuccess();
      renderAll();
      showToast(nextVal ? "Накопления цикла отмечены как отложенные" : "Резерв накоплений снова учитывается");
    } finally {
      state.mutationInFlight = false;
      cycleSavCheck.disabled = false;
    }
  });

  // Шторка Обязательных счетов
  document.getElementById("openBillsModalBtn").addEventListener("click", () => {
    triggerHaptic("light");
    closeBillEditorForm();
    renderBillsModal();
    document.getElementById("billsModal").classList.remove("hidden");
  });
  document.getElementById("closeBillsModalBtn").addEventListener("click", () => {
    closeBillEditorForm();
    document.getElementById("billsModal").classList.add("hidden");
  });
  document.getElementById("toggleAddBillFormBtn")?.addEventListener("click", () => {
    triggerHaptic("light");
    const formEl = document.getElementById("billEditorForm");
    if (formEl && !formEl.classList.contains("hidden") && !state.editingBillId) {
      closeBillEditorForm();
    } else {
      openBillEditorForm(null);
    }
  });
  document.getElementById("cancelBillBtn")?.addEventListener("click", () => {
    triggerHaptic("light");
    closeBillEditorForm();
  });

  document.getElementById("billEditorForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.mutationInFlight) return;
    const errEl = document.getElementById("billFormError");
    const saveBtn = document.getElementById("saveBillBtn");
    errEl?.classList.add("hidden");

    const nameVal = String(document.getElementById("billNameInput")?.value || "").trim();
    const rawAmt = String(document.getElementById("billAmountInput")?.value || "").trim();
    const amountVal = rawAmt && !rawAmt.startsWith("-") ? Number(rawAmt.replace(",", ".")) : NaN;
    const dayVal = Number(String(document.getElementById("billDayInput")?.value || "").trim());

    if (!nameVal || nameVal.length > 80) {
      if (errEl) {
        errEl.textContent = "Укажи название платежа (1–80 символов)";
        errEl.classList.remove("hidden");
      }
      return;
    }
    if (!Number.isFinite(amountVal) || amountVal <= 0 || amountVal > 100000000) {
      if (errEl) {
        errEl.textContent = "Укажи положительную сумму больше €0";
        errEl.classList.remove("hidden");
      }
      return;
    }
    if (!Number.isInteger(dayVal) || dayVal < 1 || dayVal > 31) {
      if (errEl) {
        errEl.textContent = "Укажи день месяца от 1 до 31";
        errEl.classList.remove("hidden");
      }
      return;
    }

    const roundedAmt = Math.round(amountVal * 100) / 100;
    const todayIso = getTodayVilniusIso();
    const ym = todayIso.slice(0, 7);

    if (!state.apiUrl) {
      if (state.editingBillId) {
        const idx = state.bills.findIndex((b) => String(b.id) === String(state.editingBillId));
        if (idx >= 0) {
          state.bills[idx] = { ...state.bills[idx], name: nameVal, amount: roundedAmt, dayOfMonth: dayVal };
        }
      } else {
        state.bills.push({
          id: "bill-" + Date.now(),
          name: nameVal,
          amount: roundedAmt,
          dayOfMonth: dayVal,
          enabled: true,
          paid: false,
          paidMonth: null,
          paidMonths: {}
        });
      }
      state.bills = normalizeBillsForCycle(state.bills, getPayCycleInfo(todayIso));
      saveBills();
      closeBillEditorForm();
      renderBillsModal();
      renderAll();
      showToast("Счёт сохранён (DEMO)");
      return;
    }

    if (!hasTelegramAuth()) {
      if (errEl) {
        errEl.textContent = "В режиме LIVE нужен вход через Telegram";
        errEl.classList.remove("hidden");
      }
      return;
    }

    state.mutationInFlight = true;
    if (saveBtn) saveBtn.disabled = true;
    try {
      let res;
      if (state.editingBillId) {
        const existing = state.bills.find((b) => String(b.id) === String(state.editingBillId));
        res = await apiCallN8n("bill_update", {
          id: state.editingBillId,
          name: nameVal,
          amount: roundedAmt,
          dayOfMonth: dayVal,
          enabled: existing ? isBillEnabled(existing) : true,
          date: todayIso,
          yearMonth: ym
        }, { returnError: true });
      } else {
        res = await apiCallN8n("bill_create", {
          name: nameVal,
          amount: roundedAmt,
          dayOfMonth: dayVal,
          enabled: true,
          date: todayIso,
          yearMonth: ym
        }, { returnError: true });
      }

      if (!res || !res.ok) {
        markSyncFailure(res?.error);
        if (errEl) {
          errEl.textContent = `Ошибка сохранения: ${res?.error || "нет связи с D1"}`;
          errEl.classList.remove("hidden");
        }
        return;
      }

      applyServerPlanner(res.planner, todayIso);
      markSyncSuccess();
      closeBillEditorForm();
      renderBillsModal();
      renderAll();
      showToast("Счёт сохранён в D1");
    } finally {
      state.mutationInFlight = false;
      if (saveBtn) saveBtn.disabled = false;
    }
  });

  // Шторка Сплита 50/50
  document.getElementById("openSharedModalBtn").addEventListener("click", () => {
    triggerHaptic("light");
    renderSharedModal();
    document.getElementById("sharedModal").classList.remove("hidden");
  });
  document.getElementById("closeSharedModalBtn").addEventListener("click", () => {
    document.getElementById("sharedModal").classList.add("hidden");
  });

  document.getElementById("seeAllHistoryBtn").addEventListener("click", () => switchTab("view-history"));

  document.getElementById("quickRefreshBtn")?.addEventListener("click", async () => {
    triggerHaptic("light");
    if (state.apiUrl) {
      showToast("Синхронизация с D1...");
      const res = await syncTransactionsFromServer();
      if (res.ok) {
        showToast("Данные синхронизированы с D1");
      } else {
        showToast(`Нет связи: ${res.error}`);
      }
    } else {
      renderAll();
      showToast("Режим DEMO: локальные данные");
    }
  });

  // Шаблоны в форме
  document.querySelectorAll("#quickTemplatesBar .preset-pill").forEach((chip) => {
    chip.addEventListener("click", () => {
      triggerHaptic("light");
      state.pendingFormExternalId = null;
      setFormType(chip.getAttribute("data-type") || "expense");
      state.selectedCategory = chip.getAttribute("data-cat");
      state.splitRatio = Number(chip.getAttribute("data-split") || 1);
      document.querySelectorAll(".s-pill").forEach((p) => {
        p.classList.toggle("active", Number(p.getAttribute("data-split")) === state.splitRatio);
      });
      document.getElementById("txDescription").value = chip.getAttribute("data-desc") || "";
      renderCategoryChips();
      updateSplitPreview();
      document.getElementById("txAmount").focus();
    });
  });

  // Деление чека
  document.querySelectorAll(".s-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      triggerHaptic("light");
      state.pendingFormExternalId = null;
      document.querySelectorAll(".s-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.splitRatio = Number(pill.getAttribute("data-split") || 1);
      if (state.splitRatio < 1 && state.selectedCategory === "Продукты") {
        state.selectedCategory = "Совместные расходы";
        renderCategoryChips();
      }
      updateSplitPreview();
    });
  });

  document.getElementById("txAmount").addEventListener("input", updateSplitPreview);

  // Период
  document.querySelectorAll(".p-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("light");
      document.querySelectorAll(".p-chip").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      state.period = btn.getAttribute("data-period");
      document.getElementById("customDatesBox").classList.toggle("hidden", state.period !== "custom");
      renderAll();
    });
  });

  document.getElementById("dateFrom").addEventListener("change", (e) => {
    state.customFrom = e.target.value;
    renderAll();
  });
  document.getElementById("dateTo").addEventListener("change", (e) => {
    state.customTo = e.target.value;
    renderAll();
  });

  // Переключатель Расход/Доход
  document.querySelectorAll(".t-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pendingFormExternalId = null;
      setFormType(btn.getAttribute("data-tx-type"));
    });
  });

  // Сабмит формы (Создание и Редактирование строго через сервер в LIVE)
  document.getElementById("txForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.mutationInFlight) return;
    const errEl = document.getElementById("formError");
    const submitBtn = document.getElementById("submitTxBtn");
    errEl.classList.add("hidden");

    if (state.apiUrl && !hasTelegramAuth()) {
      markSyncFailure("Нужен вход через Telegram");
      errEl.textContent = "В режиме LIVE нужен вход через Telegram (или переключи на DEMO)";
      errEl.classList.remove("hidden");
      return;
    }

    const rawAmountStr = String(document.getElementById("txAmount").value || "").trim();
    const enteredAmount = rawAmountStr && !rawAmountStr.startsWith("-")
      ? Number(rawAmountStr.replace(",", "."))
      : NaN;
    const dateVal = String(document.getElementById("txDate").value || "").trim().slice(0, 10);
    let descVal = document.getElementById("txDescription").value.trim();

    const customInput = document.getElementById("txCustomCategory");
    if (customInput && !customInput.classList.contains("hidden")) {
      const customVal = customInput.value.trim();
      if (customVal) {
        state.selectedCategory = customVal;
      }
    }

    if (!Number.isFinite(enteredAmount) || enteredAmount <= 0) {
      errEl.textContent = "Укажи положительную сумму больше нуля";
      errEl.classList.remove("hidden");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
      errEl.textContent = "Укажи корректную дату операции";
      errEl.classList.remove("hidden");
      return;
    }

    const ratio = state.formType === "expense" ? state.splitRatio : 1;
    const finalAmount = Math.round(enteredAmount * ratio * 100) / 100;
    if (finalAmount <= 0) {
      errEl.textContent = "Сумма после деления должна быть не меньше €0.01";
      errEl.classList.remove("hidden");
      return;
    }
    if (ratio < 1 && !descVal.includes("от €")) {
      descVal = `${descVal || "Общий чек"} (${Math.round(ratio * 100)}% от €${enteredAmount.toFixed(2)})`;
    }

    const categoryVal = String(state.selectedCategory || "Прочее").trim().slice(0, 60);
    const descriptionVal = String(descVal || categoryVal).trim().slice(0, 250);

    state.mutationInFlight = true;
    if (submitBtn) submitBtn.disabled = true;
    try {
      if (state.editingTxId) {
        const existingTx = state.transactions.find((t) => String(t.id) === String(state.editingTxId));
        if (!existingTx) {
          errEl.textContent = "Редактируемая операция не найдена";
          errEl.classList.remove("hidden");
          return;
        }
        const res = await executeServerUpdate({
          id: existingTx.id,
          externalId: existingTx.externalId,
          date: dateVal,
          type: state.formType,
          amount: finalAmount,
          category: categoryVal,
          description: descriptionVal
        });
        if (!res.ok) {
          errEl.textContent = `Ошибка сохранения: ${res.error}`;
          errEl.classList.remove("hidden");
          return;
        }
        if (descVal && state.formType === "expense") {
          learnMerchantCategory(descVal, categoryVal);
        }
        triggerHaptic("medium");
        document.getElementById("txFormModal").classList.add("hidden");
        showToast("Операция обновлена");
      } else {
        if (!state.pendingFormExternalId) {
          state.pendingFormExternalId = generateAttemptExternalId("APP");
        }
        const res = await executeServerCreate({
          externalId: state.pendingFormExternalId,
          date: dateVal,
          type: state.formType,
          amount: finalAmount,
          category: categoryVal,
          description: descriptionVal
        });
        if (!res.ok) {
          errEl.textContent = `Ошибка сохранения: ${res.error}`;
          errEl.classList.remove("hidden");
          return;
        }
        state.pendingFormExternalId = null;
        if (descVal && state.formType === "expense") {
          learnMerchantCategory(descVal, categoryVal);
        }
        triggerHaptic("medium");
        document.getElementById("txFormModal").classList.add("hidden");
        showToast("Операция сохранена");
      }
    } finally {
      state.mutationInFlight = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // Swedbank CSV
  const fileInput = document.getElementById("swedbankFileInput");
  document.getElementById("chooseCsvFileBtn").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.parsedBankTx = parseSwedbankCSV(String(reader.result || ""));
      renderParsedSwedbankPreview();
    };
    reader.readAsText(file, "UTF-8");
  });

  document.getElementById("loadSampleSwedbankBtn").addEventListener("click", () => {
    triggerHaptic("light");
    state.parsedBankTx = parseSwedbankCSV(getSampleSwedbankCsv());
    renderParsedSwedbankPreview();
  });

  document.getElementById("confirmImportTxBtn").addEventListener("click", async () => {
    if (!state.parsedBankTx.length || state.mutationInFlight) return;
    if (state.apiUrl && !hasTelegramAuth()) {
      markSyncFailure("Нужен вход через Telegram");
      showToast("В режиме LIVE нужен вход через Telegram (или включи DEMO)");
      return;
    }

    const confirmBtn = document.getElementById("confirmImportTxBtn");
    const msgEl = document.getElementById("bankImportSuccessMsg");

    // Проверяем дубликаты ТОЛЬКО по надёжному банковскому externalId.
    const existingExtIds = new Set(
      state.transactions
        .map((t) => (typeof t.externalId === "string" ? t.externalId.trim() : ""))
        .filter(Boolean)
    );
    let skippedLocal = 0;
    const candidateBatch = [];
    for (const item of state.parsedBankTx) {
      const extId = typeof item.externalId === "string" ? item.externalId.trim() : "";
      if (extId) {
        if (existingExtIds.has(extId)) {
          skippedLocal++;
          continue;
        }
        existingExtIds.add(extId);
      }
      candidateBatch.push({ ...item });
    }

    if (candidateBatch.length === 0) {
      msgEl.style.color = "";
      msgEl.textContent = `Новых операций нет (пропущено дубликатов: ${skippedLocal})`;
      msgEl.classList.remove("hidden");
      setTimeout(() => msgEl.classList.add("hidden"), 4000);
      return;
    }

    if (state.apiUrl) {
      state.mutationInFlight = true;
      confirmBtn.disabled = true;
      try {
        const res = await apiCallN8n("bulk_import", { items: candidateBatch }, { returnError: true });
        if (!res || !res.ok) {
          markSyncFailure(res?.error);
          msgEl.style.color = "#dc2626";
          msgEl.textContent = `Ошибка импорта: ${res?.error || "сервер недоступен"}`;
          msgEl.classList.remove("hidden");
          showToast("Не удалось импортировать выписку. Данные не изменены.");
          return;
        }

        await syncTransactionsFromServer();

        triggerHaptic("medium");
        const serverInserted = Number(res.insertedCount || 0);
        const totalSkipped = skippedLocal + Number(res.skippedDuplicatesCount || 0);
        const noIdCount = Number(res.withoutExternalIdCount || 0);
        let statusText = `Импортировано: ${serverInserted} (пропущено дубликатов: ${totalSkipped})`;
        if (noIdCount > 0) {
          statusText += ` · Без банковского ID: ${noIdCount} (без защиты от дублей)`;
        }
        msgEl.style.color = "";
        msgEl.textContent = statusText;
        msgEl.classList.remove("hidden");
        setTimeout(() => msgEl.classList.add("hidden"), 5000);
      } finally {
        state.mutationInFlight = false;
        confirmBtn.disabled = false;
      }
      return;
    }

    // DEMO режим (без сервера)
    for (const item of candidateBatch) {
      state.transactions.push({ ...item });
    }
    triggerHaptic("medium");
    saveTransactions();
    renderAll();
    msgEl.style.color = "";
    msgEl.textContent = `Импортировано (DEMO): ${candidateBatch.length} (пропущено дубликатов: ${skippedLocal})`;
    msgEl.classList.remove("hidden");
    setTimeout(() => msgEl.classList.add("hidden"), 3000);
  });

  document.getElementById("copyBankReportBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(buildTextReport(state.parsedBankTx, "Swedbank"));
    document.getElementById("copyBankReportBtn").textContent = "Скопировано ✓";
    setTimeout(() => (document.getElementById("copyBankReportBtn").textContent = "Скопировать отчёт"), 2000);
  });

  document.getElementById("copyPeriodReportBtn").addEventListener("click", () => {
    const periodTx = sortByDateDesc(filterByPeriod(state.transactions));
    navigator.clipboard?.writeText(buildTextReport(periodTx, "Период"));
    document.getElementById("copyPeriodReportBtn").textContent = "Скопировано ✓";
    setTimeout(() => (document.getElementById("copyPeriodReportBtn").textContent = "📋 Копировать отчёт"), 2000);
  });

  // Симуляция Apple Pay разрешена ТОЛЬКО в режиме DEMO
  document.getElementById("simulateApplePayBtn").addEventListener("click", () => {
    if (state.apiUrl) {
      showToast("Демо-симуляция Apple Pay доступна только в режиме DEMO (в LIVE данные защищены)");
      return;
    }
    triggerHaptic("medium");
    state.transactions.unshift({
      id: "applepay-" + Date.now(),
      externalId: generateAttemptExternalId("DEMO-AP"),
      date: getTodayIsoLocal(),
      type: "expense",
      amount: 16.4,
      category: "Продукты",
      description: "MAXIMA LT • Apple Pay (DEMO)"
    });
    saveTransactions();
    renderAll();
    document.getElementById("bankModal").classList.add("hidden");
    showToast("Демо-операция Apple Pay добавлена");
  });

  // Поиск и фильтры
  document.getElementById("historySearchInput").addEventListener("input", (e) => {
    state.historySearchQuery = e.target.value;
    renderAll();
  });
  document.getElementById("filterType").addEventListener("change", (e) => {
    state.historyTypeFilter = e.target.value;
    renderAll();
  });
  document.getElementById("filterCategory").addEventListener("change", (e) => {
    state.historyCategoryFilter = e.target.value;
    renderAll();
  });
  document.getElementById("exportCsvBtn").addEventListener("click", exportTransactionsToCSV);

  // Детали операции
  const closeDetail = () => document.getElementById("txDetailModal").classList.add("hidden");
  document.getElementById("closeDetailModalBtn").addEventListener("click", closeDetail);
  document.getElementById("okDetailModalBtn").addEventListener("click", closeDetail);

  document.getElementById("editTxBtn").addEventListener("click", () => {
    const tx = state.transactions.find((t) => String(t.id) === String(state.selectedTxId));
    closeDetail();
    if (tx) openFormModal(tx.type, tx);
  });

  // 1-Tap Дублирование операции на сегодня (только через сервер в LIVE)
  const dupBtn = document.getElementById("duplicateTxBtn");
  dupBtn?.addEventListener("click", async () => {
    if (state.mutationInFlight) return;
    const tx = state.transactions.find((t) => String(t.id) === String(state.selectedTxId));
    if (!tx) return;
    triggerHaptic("medium");
    if (!state.pendingDupExternalId) {
      state.pendingDupExternalId = generateAttemptExternalId("DUP");
    }
    state.mutationInFlight = true;
    dupBtn.disabled = true;
    try {
      const res = await executeServerCreate({
        externalId: state.pendingDupExternalId,
        date: getTodayIsoLocal(),
        type: tx.type,
        amount: tx.amount,
        category: tx.category,
        description: tx.description
      });
      if (!res.ok) {
        showToast(`Ошибка дублирования: ${res.error}`);
        return;
      }
      state.pendingDupExternalId = null;
      closeDetail();
      showToast("Операция продублирована на сегодня");
    } finally {
      state.mutationInFlight = false;
      dupBtn.disabled = false;
    }
  });

  const delModalBtn = document.getElementById("deleteDemoTxBtn");
  delModalBtn.addEventListener("click", () => {
    if (state.mutationInFlight) return;
    const targetId = state.selectedTxId;
    if (!targetId) return;
    askNativeConfirm("Удалить эту операцию?", async () => {
      if (state.mutationInFlight) return;
      state.mutationInFlight = true;
      delModalBtn.disabled = true;
      try {
        const res = await executeServerDelete(targetId);
        if (!res.ok) {
          showToast(`Ошибка удаления: ${res.error}`);
          return;
        }
        closeDetail();
        showToast("Операция удалена");
      } finally {
        state.mutationInFlight = false;
        delModalBtn.disabled = false;
      }
    });
  });

  // Настройки и подключение к API
  const settingsModal = document.getElementById("settingsModal");
  const updateLearnedDictLabel = () => {
    const entries = Object.entries(state.learnedMerchants || {});
    const el = document.getElementById("learnedDictSummary");
    if (!el) return;
    if (entries.length === 0) {
      el.textContent = "🧠 Самообучающийся словарь: пока 0 правил (меняй категорию при импорте, и приложение запомнит магазин)";
    } else {
      const sample = entries.slice(0, 4).map(([k, v]) => `${k} → ${v}`).join(", ");
      el.textContent = `🧠 Выучено магазинов (${entries.length}): ${sample}`;
    }
  };

  document.getElementById("modeToggleBtn").addEventListener("click", () => {
    document.getElementById("apiUrlInput").value = state.apiUrl;
    updateLearnedDictLabel();
    settingsModal.classList.remove("hidden");
  });
  document.getElementById("closeSettingsModalBtn").addEventListener("click", () => settingsModal.classList.add("hidden"));

  document.getElementById("fillTestWebhookBtn")?.addEventListener("click", () => {
    triggerHaptic("light");
    document.getElementById("apiUrlInput").value = DEFAULT_N8N_TEST_WEBHOOK;
  });

  document.getElementById("clearApiUrlBtn")?.addEventListener("click", () => {
    triggerHaptic("light");
    document.getElementById("apiUrlInput").value = "";
  });

  document.getElementById("syncFromApiBtn")?.addEventListener("click", async () => {
    triggerHaptic("medium");
    const candidateUrl = document.getElementById("apiUrlInput").value.trim() || DEFAULT_API_URL;
    state.apiUrl = candidateUrl;
    localStorage.setItem(STORAGE_KEY_API, state.apiUrl);
    loadActiveModeTransactions();
    loadActiveModeBalanceState();
    loadActiveModePlanner();
    updateModeBadge();
    renderAll();
    if (!hasTelegramAuth()) {
      showToast("Для запроса к API открой приложение внутри Telegram");
      return;
    }
    const res = await syncTransactionsFromServer();
    if (res.ok) {
      settingsModal.classList.add("hidden");
      showToast(`Синхронизировано с API (${res.count} опер.)`);
    } else {
      showToast(`Ошибка синхронизации: ${res.error}`);
    }
  });

  document.getElementById("resetDemoDataBtn").addEventListener("click", () => {
    askNativeConfirm("Сбросить демо-операции к начальному состоянию?", () => {
      state.apiUrl = "";
      localStorage.setItem(STORAGE_KEY_API, "");
      document.getElementById("apiUrlInput").value = "";
      state.transactions = getInitialDemoTransactions();
      state.bills = normalizeBillsForCycle(getDefaultMonthlyBills(), getPayCycleInfo());
      state.savingsGoal = 200;
      state.savingsExcludedForCycle = false;
      state.demoAdjustments = [];
      state.demoCycleSavingsExcluded = {};
      state.serverBalanceState = null;
      state.plannerConfigured = true;
      state.syncState = "demo";
      state.showingCachedCopy = false;
      saveTransactions();
      saveBills();
      saveDemoAdjustments();
      saveDemoCycleSavings();
      localStorage.setItem(STORAGE_KEY_SAVINGS, "200");
      updateModeBadge();
      renderAll();
      settingsModal.classList.add("hidden");
    });
  });

  document.getElementById("saveSettingsBtn").addEventListener("click", async () => {
    state.apiUrl = document.getElementById("apiUrlInput").value.trim();
    localStorage.setItem(STORAGE_KEY_API, state.apiUrl);
    loadActiveModeTransactions();
    loadActiveModeBalanceState();
    loadActiveModePlanner();
    updateModeBadge();
    renderAll();
    settingsModal.classList.add("hidden");
    if (state.apiUrl) {
      await syncTransactionsFromServer();
    }
  });
}

function setFormType(type) {
  state.formType = type;
  document.querySelectorAll(".t-btn").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-tx-type") === type);
  });
  state.selectedCategory = CATEGORIES[type][0].name;
  renderCategoryChips();
  updateSplitPreview();
}

function updateModeBadge() {
  const dot = document.getElementById("modeDot");
  const text = document.getElementById("modeBadgeText");
  const notice = document.getElementById("syncStatusNotice");
  if (!dot || !text) return;

  dot.classList.remove("online", "error");
  if (notice) {
    notice.classList.remove("error");
    notice.classList.add("hidden");
  }

  if (!state.apiUrl) {
    text.textContent = "DEMO";
    return;
  }

  if (!hasTelegramAuth()) {
    dot.classList.add("error");
    text.textContent = "Нужен вход TG";
    if (notice) {
      notice.textContent = "Нужен вход через Telegram (или переключи режим на DEMO в настройках).";
      notice.classList.add("error");
      notice.classList.remove("hidden");
    }
    return;
  }

  if (state.syncState === "connecting") {
    text.textContent = "Подключение…";
    if (notice && state.showingCachedCopy) {
      notice.textContent = "Подключение к D1… Пока отображается сохранённая на устройстве копия.";
      notice.classList.remove("hidden");
    }
    return;
  }

  if (state.syncState === "synced") {
    dot.classList.add("online");
    text.textContent = state.lastSyncAt ? `Синхр. ${state.lastSyncAt}` : "Синхронизировано";
    return;
  }

  // offline_cache или сбой запроса
  dot.classList.add("error");
  if (state.transactions.length > 0) {
    text.textContent = "Нет связи • кэш";
    if (notice) {
      notice.textContent = "Нет связи с сервером — показана сохранённая копия (данные могут быть устаревшими).";
      notice.classList.add("error");
      notice.classList.remove("hidden");
    }
  } else {
    text.textContent = "Нет связи";
    if (notice) {
      notice.textContent = `Нет связи с сервером D1${state.lastSyncError ? ": " + state.lastSyncError : ""}.`;
      notice.classList.add("error");
      notice.classList.remove("hidden");
    }
  }
}

function checkVilniusDayChange() {
  const todayNow = getTodayVilniusIso();
  if (todayNow === state.lastRenderedVilniusDate) return;
  state.lastRenderedVilniusDate = todayNow;
  const cycle = getPayCycleInfo(todayNow);
  state.bills = normalizeBillsForCycle(state.bills, cycle);
  if (!state.apiUrl) {
    state.savingsExcludedForCycle = Boolean(state.demoCycleSavingsExcluded?.[cycle.cycleKey]);
  }
  renderAll();
  if (state.apiUrl && hasTelegramAuth() && !state.mutationInFlight) {
    syncTransactionsFromServer();
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  initTelegramWebApp();
  loadAllState();
  renderCategoryChips();
  initEvents();
  updateModeBadge();
  renderAll();
  if (state.apiUrl && hasTelegramAuth()) {
    await syncTransactionsFromServer();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkVilniusDayChange();
  });
  window.addEventListener("focus", checkVilniusDayChange);
  setInterval(checkVilniusDayChange, 60000);
});
