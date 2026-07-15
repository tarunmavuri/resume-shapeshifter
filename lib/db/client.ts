import path from "path";
import fs from "fs";

// ─── Resolve DB path ─────────────────────────────────────────────────────────
// DATABASE_URL in .env.local (e.g. "./dev.db") — relative to project root.
const dbUrl = process.env.DATABASE_URL ?? "./dev.db";
const dbPath = path.isAbsolute(dbUrl)
  ? dbUrl
  : path.resolve(/* turbopackIgnore: true */ process.cwd(), dbUrl);

// ─── Singleton ───────────────────────────────────────────────────────────────
// better-sqlite3 is a native C++ addon that won't work in Vercel's serverless
// environment. We import it dynamically and fall back to a null DB when the
// native module isn't available (e.g. on Vercel, Edge, or any platform without
// native compilation support).

type Database = import("better-sqlite3").Database;

let _db: Database | null = null;
let _unavailable = false;

export function getDb(): Database | null {
  if (_unavailable) return null;
  if (_db) return _db;

  try {
    // Dynamic require — avoids bundler issues on platforms that don't support
    // native Node.js addons.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BetterSqlite3 = require("better-sqlite3") as typeof import("better-sqlite3");
    _db = new BetterSqlite3(dbPath);

    // Enable WAL mode for better concurrency in dev
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");

    // Run schema migrations (idempotent — all CREATE TABLE IF NOT EXISTS)
    const schemaPath = path.resolve(/* turbopackIgnore: true */ process.cwd(), "lib/db/schema.sql");
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, "utf-8");
      _db.exec(schema);
    } else {
      console.warn("[DB] schema.sql not found at", schemaPath);
    }

    return _db;
  } catch (err) {
    _unavailable = true;
    console.warn(
      "[DB] better-sqlite3 not available — running without persistence.",
      err instanceof Error ? err.message : ""
    );
    return null;
  }
}
