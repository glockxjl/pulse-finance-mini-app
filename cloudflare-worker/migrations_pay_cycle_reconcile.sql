-- Миграция: ручная сверка баланса и состояние резерва накоплений зарплатного цикла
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
