-- Additive migration: independent review queue, no public-site execution.
CREATE TABLE IF NOT EXISTS action_items (
 id TEXT PRIMARY KEY NOT NULL,
 title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 200),
 department TEXT NOT NULL CHECK(department IN ('command','tasks','shows','index','actions','analytics','marketing','partnerships')),
 priority INTEGER NOT NULL CHECK(priority BETWEEN 1 AND 4),
 finding TEXT NOT NULL CHECK(length(trim(finding)) BETWEEN 1 AND 10000),
 proposal TEXT NOT NULL CHECK(length(trim(proposal)) BETWEEN 1 AND 10000),
 evidence TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','deferred','completed')),
 source TEXT NOT NULL DEFAULT 'manual' CHECK(source IN ('manual','chatgpt','automation')),
 decision_note TEXT NOT NULL DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS action_queue ON action_items(status,priority,created_at);
CREATE TRIGGER IF NOT EXISTS action_no_delete BEFORE DELETE ON action_items BEGIN SELECT RAISE(ABORT,'Action history must be retained'); END;
