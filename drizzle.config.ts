import { defineConfig } from "drizzle-kit";
import { readFileSync } from "node:fs";

// drizzle-kit doesn't read .env.local automatically — load DATABASE_URL for
// `migrate` / `push`. (`generate` needs no connection.)
if (!process.env.DATABASE_URL) {
  try {
    const env = readFileSync(".env.local", "utf8");
    const m = env.match(/^DATABASE_URL=(.*)$/m);
    if (m) process.env.DATABASE_URL = m[1].trim().replace(/^["']|["']$/g, "");
  } catch {
    // no .env.local yet — fine for `generate`
  }
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
