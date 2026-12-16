import Database from "better-sqlite3"
import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "quantsun.db")

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

const db = new Database(DB_PATH)
db.pragma("journal_mode = WAL")
db.pragma("foreign_keys = ON")

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
  admin_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'superadmin'
);

CREATE TABLE IF NOT EXISTS career_paths (
  path_id            TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  description        TEXT DEFAULT '',
  estimated_timeline TEXT DEFAULT '',
  icon               TEXT DEFAULT '',
  color              TEXT DEFAULT '#C17F3A',
  interview_cats     TEXT DEFAULT '[]',
  comp_keywords      TEXT DEFAULT '[]',
  firms              TEXT DEFAULT '[]',
  updated_at         TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS courses (
  course_id   TEXT PRIMARY KEY,
  subject     TEXT NOT NULL,
  institution TEXT DEFAULT '',
  code        TEXT DEFAULT '',
  name        TEXT NOT NULL,
  source      TEXT DEFAULT '',
  link        TEXT DEFAULT '',
  lectures    TEXT DEFAULT '0/?',
  priority    TEXT NOT NULL DEFAULT 'B' CHECK (priority IN ('A','B','C')),
  status      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS course_prerequisites (
  course_id       TEXT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  prerequisite_id TEXT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  PRIMARY KEY (course_id, prerequisite_id)
);

CREATE TABLE IF NOT EXISTS career_path_courses (
  path_id      TEXT NOT NULL REFERENCES career_paths(path_id) ON DELETE CASCADE,
  course_id    TEXT REFERENCES courses(course_id) ON DELETE CASCADE,
  milestone_id TEXT,
  milestone    TEXT,
  sort         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (path_id, course_id, milestone_id)
);

CREATE TABLE IF NOT EXISTS schedule_meta (
  course_id   TEXT PRIMARY KEY REFERENCES courses(course_id) ON DELETE CASCADE,
  code        TEXT DEFAULT '',
  full_name   TEXT DEFAULT '',
  textbook    TEXT DEFAULT '',
  playlist_url TEXT DEFAULT '',
  ocw_url     TEXT DEFAULT '',
  notes_page  TEXT DEFAULT '',
  ps_page     TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS schedules (
  schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id   TEXT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  lecture_no  INTEGER NOT NULL,
  title       TEXT NOT NULL,
  video_id    TEXT DEFAULT '',
  ps          TEXT DEFAULT '',
  UNIQUE (course_id, lecture_no)
);

CREATE TABLE IF NOT EXISTS competitions (
  comp_id    TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  org        TEXT DEFAULT '',
  deadline   TEXT DEFAULT 'TBA',
  start_date TEXT DEFAULT '',
  end_date   TEXT DEFAULT '',
  mode       TEXT DEFAULT '',
  location   TEXT DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'tba' CHECK (status IN ('open','tba','closed')),
  category   TEXT DEFAULT '',
  prize      TEXT DEFAULT '',
  link       TEXT DEFAULT '',
  description TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS internships (
  internship_id TEXT PRIMARY KEY,
  company       TEXT NOT NULL,
  role          TEXT NOT NULL,
  location      TEXT DEFAULT '',
  deadline      TEXT DEFAULT 'TBA',
  link          TEXT DEFAULT '',
  type          TEXT DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'tba' CHECK (status IN ('open','tba','closed')),
  notes         TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS jobs (
  job_id   TEXT PRIMARY KEY,
  company  TEXT NOT NULL,
  role     TEXT NOT NULL,
  type     TEXT DEFAULT '',
  location TEXT DEFAULT '',
  status   TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','rolling','closed')),
  link     TEXT DEFAULT '',
  notes    TEXT DEFAULT '',
  posted   TEXT DEFAULT ''
);
`)

export default db
export { DB_PATH }
