-- שלב א של המאגר (8.12.2026): כרטיסים לאישור, תמונות, תיעוד הסכמה ותקרות. מריצים על המאגר החי רק אחרי "כן" של גילעד.
CREATE TABLE IF NOT EXISTS cards (
  who INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending',
  photo_mode TEXT NOT NULL DEFAULT 'all',
  suggest_ok INTEGER NOT NULL DEFAULT 0,
  consent_ver TEXT NOT NULL,
  consent_at TEXT NOT NULL,
  submitted TEXT NOT NULL,
  reviewed TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS photos (who INTEGER PRIMARY KEY, jpg BLOB NOT NULL, bytes INTEGER NOT NULL, uploaded TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS consents (id INTEGER PRIMARY KEY AUTOINCREMENT, mailhash TEXT NOT NULL, kind TEXT NOT NULL, ver TEXT NOT NULL, at TEXT NOT NULL, iph TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS usage (who INTEGER NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (who, day, kind));
