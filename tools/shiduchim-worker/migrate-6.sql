-- שלב ב של המאגר, יסודות (8.12.2026): גרסה מאושרת שנשארת בזמן עריכה, כניסה אחרונה, אימות מייל, והטבלאות של הדפדוף.
-- תוספות בלבד: השרת הישן ממשיך לעבוד אחרי ההרצה. מריצים על המאגר החי פעם אחת, לפני פריסת השרת, ורק אחרי "כן" של גילעד.
ALTER TABLE waitlist ADD COLUMN seen TEXT NOT NULL DEFAULT '';
ALTER TABLE waitlist ADD COLUMN mail_ok INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cards ADD COLUMN live TEXT NOT NULL DEFAULT '';
ALTER TABLE cards ADD COLUMN live_at TEXT NOT NULL DEFAULT '';
ALTER TABLE photos ADD COLUMN live BLOB;
ALTER TABLE photos ADD COLUMN thumb BLOB;
UPDATE cards SET live = data, live_at = reviewed WHERE state = 'approved';
UPDATE photos SET live = jpg WHERE who IN (SELECT who FROM cards WHERE state = 'approved');

CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lo INTEGER NOT NULL, hi INTEGER NOT NULL,
  by INTEGER NOT NULL,
  lo_ok INTEGER NOT NULL DEFAULT 0, hi_ok INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'sent',
  lo_date INTEGER NOT NULL DEFAULT 0, hi_date INTEGER NOT NULL DEFAULT 0, date_at TEXT NOT NULL DEFAULT '',
  gift TEXT NOT NULL DEFAULT '',
  created TEXT NOT NULL, answered TEXT NOT NULL DEFAULT '', closed TEXT NOT NULL DEFAULT '',
  UNIQUE (lo, hi)
);
CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, who INTEGER NOT NULL, about INTEGER NOT NULL, reason TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'new', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS blocks (who INTEGER NOT NULL, whom INTEGER NOT NULL, PRIMARY KEY (who, whom));
