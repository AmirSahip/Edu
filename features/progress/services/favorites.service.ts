import { getStore, uid } from "@/lib/db/store";
import { getLessonById } from "@/features/lessons/services/lesson.service";

export function isFavorite(userId: string, lessonId: string) {
  return getStore().favorites.some(
    (f) => f.userId === userId && f.lessonId === lessonId
  );
}

export function toggleFavorite(userId: string, lessonId: string) {
  const store = getStore();
  const existing = store.favorites.find(
    (f) => f.userId === userId && f.lessonId === lessonId
  );
  if (existing) {
    store.favorites = store.favorites.filter((f) => f.id !== existing.id);
    return false;
  }
  store.favorites.push({
    id: uid("fav"),
    userId,
    lessonId,
    createdAt: new Date().toISOString(),
  });
  return true;
}

export function listFavorites(userId: string) {
  return getStore()
    .favorites.filter((f) => f.userId === userId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .map((f) => {
      const lesson = getLessonById(f.lessonId);
      return lesson ? { ...f, lesson } : null;
    })
    .filter(Boolean);
}
