-- פרגון – רשת חברתית נקייה, שלב 1 (מבוגרים בלבד). Cloudflare D1.
-- זמנים: מילישניות. מזהים: אקראיים (לא רצים), כדי שאי אפשר לנחש.

CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE,            -- נמחק כשהחשבון נמחק
  email TEXT,
  full_name TEXT NOT NULL,
  invited_by TEXT,                   -- מי ערב לו (עץ ההזמנות)
  adult_confirmed_by TEXT,           -- מי אישר שהוא בן 18+
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','frozen','expelled','deleted')),
  is_admin INTEGER NOT NULL DEFAULT 0,   -- נאמן רשת. נקבע רק ביצירה, לפי ADMIN_EMAILS
  can_invite INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE TABLE IF NOT EXISTS communities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,                -- family | class | synagogue | other
  strictness TEXT NOT NULL DEFAULT '',   -- החמרה של הקהילה על רף הרשת
  created_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS memberships (
  community_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member','manager')),
  joined_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL DEFAULT 0,    -- בשביל "סיימת להיום"
  welcomed INTEGER NOT NULL DEFAULT 0,   -- ראה את מסך הפתיחה
  PRIMARY KEY (community_id, person_id)
);
CREATE INDEX IF NOT EXISTS memberships_person ON memberships(person_id);

CREATE TABLE IF NOT EXISTS invites (
  code_hash TEXT PRIMARY KEY,        -- הקוד עצמו לא נשמר
  community_id TEXT NOT NULL,
  inviter_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_by TEXT,
  used_at INTEGER
);
CREATE INDEX IF NOT EXISTS invites_inviter ON invites(inviter_id, created_at);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  community_id TEXT NOT NULL,
  author_id TEXT NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('pending','visible','hidden','rejected','deleted')),
  reason TEXT,
  hold INTEGER NOT NULL DEFAULT 0,   -- נעילת ראיות: לא מוחקים
  created_at INTEGER NOT NULL,
  published_at INTEGER NOT NULL DEFAULT 0   -- לפי זה הקיר מסודר; מתעדכן כשמנהל מאשר
);
CREATE INDEX IF NOT EXISTS posts_published ON posts(community_id, published_at DESC, id DESC);
CREATE TRIGGER IF NOT EXISTS posts_published_default AFTER INSERT ON posts WHEN NEW.published_at=0
BEGIN UPDATE posts SET published_at=NEW.created_at WHERE id=NEW.id; END;

CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  uploader_id TEXT NOT NULL,
  r2_key TEXT,                       -- NULL אחרי מחיקה
  status TEXT NOT NULL CHECK (status IN ('pending','visible','hidden','rejected','deleted')),
  verdict TEXT,                      -- ok | doubt | forbidden
  reason TEXT,
  engine TEXT,
  reviewed_by TEXT,
  reviewed_at INTEGER,
  appealed INTEGER NOT NULL DEFAULT 0,
  purge_at INTEGER,
  hold INTEGER NOT NULL DEFAULT 0,
  w INTEGER, h INTEGER, bytes INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS images_post ON images(post_id);

CREATE TABLE IF NOT EXISTS pargunim (
  post_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('heart','clap','smile','thanks')),  -- אין סוג שלילי
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, person_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  author_id TEXT NOT NULL,
  text TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','visible','hidden','rejected','deleted')),
  reason TEXT,
  hold INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS comments_post ON comments(post_id, created_at);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  community_id TEXT,
  target_type TEXT NOT NULL CHECK (target_type IN ('post','comment','image','person')),
  target_id TEXT NOT NULL,
  target_owner TEXT NOT NULL,
  reporter_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',    -- open | removed | kept
  handled_by TEXT,
  handled_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (target_type, target_id, reporter_id)
);

CREATE TABLE IF NOT EXISTS blocks (
  blocker_id TEXT NOT NULL,
  blocked_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);

CREATE TABLE IF NOT EXISTS consents (
  person_id TEXT NOT NULL,
  doc_version TEXT NOT NULL,
  accepted_at INTEGER NOT NULL,
  PRIMARY KEY (person_id, doc_version)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT,
  at INTEGER NOT NULL
);
-- יומן שרק מוסיפים אליו
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append only'); END;
CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append only'); END;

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

CREATE TABLE IF NOT EXISTS rate (
  who TEXT NOT NULL,
  action TEXT NOT NULL,
  hour INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (who, action, hour)
);
