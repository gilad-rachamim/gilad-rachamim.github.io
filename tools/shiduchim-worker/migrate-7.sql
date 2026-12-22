-- קוד כניסה בן 6 ספרות (19.12.2026). להריץ לפני פריסת ה-worker
CREATE TABLE IF NOT EXISTS logincodes (who INTEGER PRIMARY KEY, hash TEXT NOT NULL, exp TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0);
