import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";

/**
 * Drizzle client over Supabase Postgres. Null until DATABASE_URL is set, so
 * the repository layer can fall back to local persistence. Server-only.
 */
const url = process.env.DATABASE_URL;

// Reuse one connection across dev hot-reloads.
const g = globalThis as unknown as { _pg?: ReturnType<typeof postgres> };
const client = url ? (g._pg ??= postgres(url, { prepare: false })) : null;

export const db = client ? drizzle(client, { schema }) : null;
export const isDbConfigured = () => Boolean(url);
