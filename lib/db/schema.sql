-- Resume Shapeshifter — SQLite Schema
-- Run automatically by lib/db/client.ts on first connect

-- Users (session-keyed for MVP — no auth)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Resumes
CREATE TABLE IF NOT EXISTS resumes (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,
  raw_text    TEXT NOT NULL,
  profile_json TEXT NOT NULL,   -- JSON of ResumeProfile
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Job Descriptions
CREATE TABLE IF NOT EXISTS job_descriptions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT,
  raw_text    TEXT NOT NULL,
  profile_json TEXT NOT NULL,   -- JSON of JobDescriptionProfile
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tailoring Runs
CREATE TABLE IF NOT EXISTS tailoring_runs (
  id                   TEXT PRIMARY KEY,
  resume_id            TEXT REFERENCES resumes(id),
  jd_id                TEXT REFERENCES job_descriptions(id),
  before_score_json    TEXT NOT NULL,
  tailored_resume_json TEXT NOT NULL,
  after_score_json     TEXT NOT NULL,
  gap_report_json      TEXT NOT NULL,
  warnings_acknowledged INTEGER NOT NULL DEFAULT 0,
  created_at           DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Exported Documents
CREATE TABLE IF NOT EXISTS exported_documents (
  id               TEXT PRIMARY KEY,
  tailoring_run_id TEXT REFERENCES tailoring_runs(id),
  type             TEXT CHECK(type IN ('tailored_resume', 'comparison')) NOT NULL,
  storage_path     TEXT,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
);
