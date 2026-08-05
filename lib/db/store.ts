import { createSeedStore } from "@/lib/db/seed";
import type { MemoryStore } from "@/lib/db/types";

const globalForStore = globalThis as unknown as {
  __englishHubStore?: MemoryStore;
};

export function getStore(): MemoryStore {
  if (!globalForStore.__englishHubStore) {
    globalForStore.__englishHubStore = createSeedStore();
  }
  return globalForStore.__englishHubStore;
}

export function resetStore() {
  globalForStore.__englishHubStore = createSeedStore();
}

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
