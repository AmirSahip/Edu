export const isMemoryDb =
  process.env.USE_MEMORY_DB !== "false" &&
  (process.env.USE_MEMORY_DB === "true" || !process.env.DATABASE_URL?.includes("localhost:5432") || process.env.USE_MEMORY_DB !== "false");

// Prefer memory DB unless explicitly disabled
export function useMemoryDb() {
  if (process.env.USE_MEMORY_DB === "false") return false;
  return process.env.USE_MEMORY_DB === "true" || !process.env.DATABASE_URL;
}
