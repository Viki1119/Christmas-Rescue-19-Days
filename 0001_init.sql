CREATE TABLE IF NOT EXISTS houses (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  owner_name TEXT,
  level TEXT,
  furniture_json TEXT NOT NULL DEFAULT '[]',
  completed_json TEXT NOT NULL DEFAULT '[]',
  inventory_json TEXT NOT NULL DEFAULT '[]',
  claimed_at TEXT,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_houses_code ON houses(code);
