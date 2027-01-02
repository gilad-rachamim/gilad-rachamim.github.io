-- פעם אחת על מסד קיים (אחרי schema.sql הישן): npx wrangler d1 execute shiduchim --remote --file migrate-2.sql
ALTER TABLE waitlist ADD COLUMN src TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  src TEXT NOT NULL DEFAULT '',
  day TEXT NOT NULL,
  ip TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS events_day ON events (day, type);
CREATE INDEX IF NOT EXISTS events_ip ON events (ip, day);
