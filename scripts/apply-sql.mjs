// Apply a .sql file to the database (additive DDL only).
// Run: node --env-file=.env.local scripts/apply-sql.mjs lib/db/sql/<file>.sql
import postgres from "postgres";
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: apply-sql.mjs <path-to-sql>");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, { prepare: false });
try {
  await sql.unsafe(readFileSync(file, "utf8"));
  console.log(`applied ${file}`);
} catch (e) {
  console.error("ERROR:", e.message);
  process.exit(1);
} finally {
  await sql.end();
}
