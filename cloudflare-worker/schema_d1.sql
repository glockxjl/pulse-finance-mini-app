CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  externalId TEXT UNIQUE,
  userId TEXT DEFAULT '1604405483',
  createdAt TEXT DEFAULT (datetime('now')),
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(createdAt);
CREATE INDEX IF NOT EXISTS idx_transactions_external_id ON transactions(externalId);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  createdAt TEXT DEFAULT (datetime('now')),
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS planner_settings (
  userId TEXT PRIMARY KEY,
  monthlySavingsGoal REAL NOT NULL DEFAULT 0,
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS recurring_bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL DEFAULT '1604405483',
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  dayOfMonth INTEGER NOT NULL CHECK(dayOfMonth BETWEEN 1 AND 31),
  enabled INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT DEFAULT (datetime('now')),
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recurring_bills_user ON recurring_bills(userId);

CREATE TABLE IF NOT EXISTS bill_payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL DEFAULT '1604405483',
  billId INTEGER NOT NULL,
  yearMonth TEXT NOT NULL,
  paidAt TEXT DEFAULT (datetime('now')),
  UNIQUE(userId, billId, yearMonth)
);

CREATE INDEX IF NOT EXISTS idx_bill_payments_user_month ON bill_payments(userId, yearMonth);

CREATE TABLE IF NOT EXISTS balance_adjustments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL DEFAULT '1604405483',
  date TEXT NOT NULL,
  amount REAL NOT NULL,
  deltaCents INTEGER NOT NULL,
  targetBalanceCents INTEGER NOT NULL,
  previousBalanceCents INTEGER NOT NULL,
  cycleKey TEXT NOT NULL,
  externalId TEXT NOT NULL UNIQUE,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_balance_adjustments_user_id ON balance_adjustments(userId, id DESC);

CREATE TABLE IF NOT EXISTS cycle_savings_state (
  userId TEXT NOT NULL DEFAULT '1604405483',
  cycleKey TEXT NOT NULL,
  savingsExcluded INTEGER NOT NULL DEFAULT 0,
  updatedAt TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (userId, cycleKey)
);
