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
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS posts_feed ON posts(community_id, created_at DESC, id DESC);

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

CREATE TABLE IF NOT EXISTS rate (
  who TEXT NOT NULL,
  action TEXT NOT NULL,
  hour INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (who, action, hour)
);
