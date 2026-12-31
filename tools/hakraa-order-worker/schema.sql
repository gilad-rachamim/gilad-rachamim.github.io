CREATE TABLE IF NOT EXISTS customers (
  code_hash TEXT PRIMARY KEY, created INTEGER, partner INTEGER, balance INTEGER, expires INTEGER
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, code_hash TEXT, created INTEGER, kind TEXT, title TEXT, text TEXT,
  words INTEGER, pages INTEGER, free INTEGER, price INTEGER, status TEXT, paid INTEGER, url TEXT, srt TEXT,
  name TEXT, phone TEXT, phone_hash TEXT, use TEXT, ask_partner INTEGER, ask_coupon INTEGER,
  reason TEXT, credited INTEGER, closed INTEGER,
  token TEXT, video TEXT, ask_video INTEGER, fixes TEXT, redo INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS orders_code ON orders(code_hash);
CREATE INDEX IF NOT EXISTS orders_token ON orders(token);
CREATE TABLE IF NOT EXISTS apikeys (key_hash TEXT PRIMARY KEY, code_hash TEXT, cap INTEGER, used INTEGER, revoked INTEGER, created INTEGER);
CREATE TABLE IF NOT EXISTS trials (phone_hash TEXT PRIMARY KEY, created INTEGER);
CREATE TABLE IF NOT EXISTS actions (t INTEGER, order_id INTEGER, act TEXT);
CREATE TABLE IF NOT EXISTS limits (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day));
