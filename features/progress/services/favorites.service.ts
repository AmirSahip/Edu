import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import { ensureSeeded } from "@/lib/db/seed-prisma";
import { getStore, uid } from "@/lib/db/store";
import { getLessonById } from "@/features/lessons/services/lesson.service";

export async function isFavorite(userId: string, lessonId: string) {
  if (useMemoryDb()) {
    return getStore().favorites.some(
      (f) => f.userId === userId && f.lessonId === lessonId
    );
  }
  await ensureSeeded();
  const row = await prisma.favorite.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });
  return Boolean(row);
}

export async function toggleFavorite(userId: string, lessonId: string) {
  if (useMemoryDb()) {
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

  await ensureSeeded();
  const existing = await prisma.favorite.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });
  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return false;
  }
  await prisma.favorite.create({ data: { userId, lessonId } });
  return true;
}

export async function listFavorites(userId: string) {
  if (useMemoryDb()) {
    return getStore()
      .favorites.filter((f) => f.userId === userId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .map((f) => {
        const lesson = getLessonById(f.lessonId);
        return lesson ? { ...f, lesson } : null;
      })
      .filter(Boolean);
  }

  await ensureSeeded();
  const favs = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return favs
    .map((f) => {
      const lesson = getLessonById(f.lessonId);
      return lesson
        ? {
            id: f.id,
            userId: f.userId,
            lessonId: f.lessonId,
            createdAt: f.createdAt.toISOString(),
            lesson,
          }
        : null;
    })
    .filter(Boolean);
}
