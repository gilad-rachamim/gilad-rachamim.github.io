-- פעם אחת על המסד החי: npx wrangler d1 execute shiduchim --remote --file migrate-3.sql
-- שאלת רשות: שמירת שבת (shomer|masorti|lo|'')
ALTER TABLE waitlist ADD COLUMN shabbat TEXT NOT NULL DEFAULT '';
