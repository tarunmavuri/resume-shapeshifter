import { v4 as uuidv4 } from "uuid";
import { getDb } from "./client";
import type {
  ResumeProfile,
  JobDescriptionProfile,
  TailoringRun,
} from "@/lib/schemas";

// ─── Resumes ─────────────────────────────────────────────────────────────────

/**
 * Persist a parsed resume. Returns the generated UUID.
 * Returns empty string if DB is unavailable (serverless).
 */
export function saveResume(profile: ResumeProfile, rawText: string): string {
  const db = getDb();
  if (!db) return "";
  const id = uuidv4();
  db.prepare(
    `INSERT INTO resumes (id, raw_text, profile_json) VALUES (?, ?, ?)`
  ).run(id, rawText, JSON.stringify(profile));
  return id;
}

// ─── Job Descriptions ─────────────────────────────────────────────────────────

/**
 * Persist a parsed job description. Returns the generated UUID.
 * Returns empty string if DB is unavailable (serverless).
 */
export function saveJobDescription(
  profile: JobDescriptionProfile,
  rawText: string
): string {
  const db = getDb();
  if (!db) return "";
  const id = uuidv4();
  db.prepare(
    `INSERT INTO job_descriptions (id, raw_text, profile_json) VALUES (?, ?, ?)`
  ).run(id, rawText, JSON.stringify(profile));
  return id;
}

// ─── Tailoring Runs ───────────────────────────────────────────────────────────

/**
 * Persist a complete TailoringRun (after tailoring is done).
 * Returns the run's UUID (run.id). No-op if DB is unavailable.
 */
export function saveTailoringRun(run: TailoringRun): string {
  const db = getDb();
  if (!db) return run.id;

  // Upsert resume + jd first to satisfy FK constraints
  const resumeId = saveResume(run.resumeProfile, "");
  const jdId = saveJobDescription(run.jdProfile, "");

  db.prepare(
    `INSERT INTO tailoring_runs
       (id, resume_id, jd_id, before_score_json, tailored_resume_json,
        after_score_json, gap_report_json, warnings_acknowledged)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    run.id,
    resumeId,
    jdId,
    JSON.stringify(run.beforeScore),
    JSON.stringify(run.tailoredResume),
    JSON.stringify(run.afterScore),
    JSON.stringify(run.gapReport),
    run.warningsAcknowledged ? 1 : 0
  );

  return run.id;
}

/**
 * Retrieve a TailoringRun by ID. Returns null if not found or DB unavailable.
 */
export function getTailoringRun(id: string): TailoringRun | null {
  const db = getDb();
  if (!db) return null;

  const row = db
    .prepare(
      `SELECT tr.*, r.profile_json AS resume_json, r.raw_text AS resume_raw,
              jd.profile_json AS jd_json
       FROM tailoring_runs tr
       JOIN resumes r ON r.id = tr.resume_id
       JOIN job_descriptions jd ON jd.id = tr.jd_id
       WHERE tr.id = ?`
    )
    .get(id) as Record<string, string> | undefined;

  if (!row) return null;

  return {
    id: row.id,
    createdAt: row.created_at,
    resumeProfile: JSON.parse(row.resume_json),
    jdProfile: JSON.parse(row.jd_json),
    beforeScore: JSON.parse(row.before_score_json),
    tailoredResume: JSON.parse(row.tailored_resume_json),
    afterScore: JSON.parse(row.after_score_json),
    gapReport: JSON.parse(row.gap_report_json),
    warningsAcknowledged: Boolean(row.warnings_acknowledged),
  };
}

// ─── Exported Documents ───────────────────────────────────────────────────────

/**
 * Record that a PDF was exported for a given run. No-op if DB unavailable.
 */
export function saveExportedDocument(
  tailoringRunId: string,
  type: "tailored_resume" | "comparison",
  storagePath: string
): void {
  const db = getDb();
  if (!db) return;
  const id = uuidv4();
  db.prepare(
    `INSERT INTO exported_documents (id, tailoring_run_id, type, storage_path)
     VALUES (?, ?, ?, ?)`
  ).run(id, tailoringRunId, type, storagePath);
}
