/**
 * true  → in-memory (local demo only; NEVER on multi-instance hosts)
 * false → Prisma + PostgreSQL (Supabase)
 *
 * Production always uses Postgres when DATABASE_URL is set.
 */
/** Prefer name without "use" prefix — avoids react-hooks/rules-of-hooks false positives. */
export function isMemoryDb(): boolean {
  if (process.env.USE_MEMORY_DB === "true") {
    // Hard-block memory mode on Vercel / production
    if (
      process.env.VERCEL === "1" ||
      process.env.NODE_ENV === "production"
    ) {
      return false;
    }
    return true;
  }
  if (process.env.USE_MEMORY_DB === "false") return false;
  // Default: memory only when no database URL
  return !process.env.DATABASE_URL;
}
