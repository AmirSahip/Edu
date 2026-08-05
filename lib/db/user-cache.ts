import type { DbUser } from "@/lib/db/types";

const globalUser = globalThis as unknown as {
  __userCache?: Map<string, { at: number; user: DbUser }>;
};

function cacheMap() {
  if (!globalUser.__userCache) globalUser.__userCache = new Map();
  return globalUser.__userCache;
}

const TTL_MS = 90_000;

export function getCachedUser(id: string): DbUser | null {
  const hit = cacheMap().get(id);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    cacheMap().delete(id);
    return null;
  }
  return hit.user;
}

export function setCachedUser(user: DbUser) {
  cacheMap().set(user.id, { at: Date.now(), user });
  // Also index by email lookups if we store email key separately
  if (user.email) {
    cacheMap().set(`email:${user.email}`, { at: Date.now(), user });
  }
}

export function getCachedUserByEmail(email: string): DbUser | null {
  return getCachedUser(`email:${email.toLowerCase()}`);
}

export function invalidateUserCache(id?: string) {
  if (!id) {
    cacheMap().clear();
    return;
  }
  const u = cacheMap().get(id)?.user;
  cacheMap().delete(id);
  if (u?.email) cacheMap().delete(`email:${u.email}`);
}
