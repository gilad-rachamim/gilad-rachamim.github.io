-- גל 0 (29.11.2026) – מעדכן מסד שכבר באוויר. מריצים פעם אחת, לפני פריסת השרת החדש:
--   npx wrangler d1 execute pirgun --remote --file migrations/002-gal0.sql
-- (מסד חדש מקבל הכול מ-schema.sql ולא צריך את הקובץ הזה.)
-- השרת הישן ממשיך לעבוד אחרי ההרצה: הטריגר ממלא את published_at.

ALTER TABLE posts ADD COLUMN published_at INTEGER NOT NULL DEFAULT 0;
-- פוסטים קיימים: זמן הכתיבה, או האישור האחרון של תמונה בהם
UPDATE posts SET published_at = MAX(created_at,
  COALESCE((SELECT MAX(i.reviewed_at) FROM images i WHERE i.post_id=posts.id AND i.status='visible'), 0));
DROP INDEX IF EXISTS posts_feed;
CREATE INDEX IF NOT EXISTS posts_published ON posts(community_id, published_at DESC, id DESC);
CREATE TRIGGER IF NOT EXISTS posts_published_default AFTER INSERT ON posts WHEN NEW.published_at=0
BEGIN UPDATE posts SET published_at=NEW.created_at WHERE id=NEW.id; END;

ALTER TABLE memberships ADD COLUMN welcomed INTEGER NOT NULL DEFAULT 0;
UPDATE memberships SET welcomed=1;      -- מי שכבר בפנים לא רואה מסך פתיחה

-- קישור קהילה: אחד לקהילה, פג, וניתן לביטול. הקוד עצמו לא נשמר
CREATE TABLE IF NOT EXISTS community_links (
  code_hash TEXT PRIMARY KEY,
  community_id TEXT NOT NULL UNIQUE,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

-- בקשות הצטרפות. אחרי החלטה נמחקים המזהה של גוגל והמייל
CREATE TABLE IF NOT EXISTS join_requests (
  id TEXT PRIMARY KEY,
  community_id TEXT NOT NULL,
  sub_hash TEXT NOT NULL,            -- כדי שאותו אדם לא יבקש פעמיים
  google_sub TEXT,                   -- רק לאדם חדש, ורק כל עוד הבקשה ממתינה
  email TEXT NOT NULL DEFAULT '',
  person_id TEXT,                    -- אם כבר יש לו חשבון
  full_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  decided_by TEXT,
  decided_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (community_id, sub_hash)
);

-- מכשירים שביקשו התראה
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  person_id TEXT NOT NULL,
  last_sent INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS push_subs_person ON push_subs(person_id);
