/**
 * Apply supabase/submissions.sql to the configured Neon database.
 *
 * Run with: npm run migrate:submissions
 */

import { existsSync, readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

function loadEnvFile(path: string) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    if (!key || key in process.env) continue;
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Missing DATABASE_URL. Set it in .env.local.");
    process.exit(1);
  }

  const sql = neon(url, { fullResults: false });
  const statements = readFileSync("supabase/submissions.sql", "utf8")
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);

  for (const statement of statements) {
    await sql.query(statement);
  }

  console.log(
    `Applied ${statements.length} statement(s): culture_submissions is ready.`,
  );
}

main().catch((error: unknown) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
