import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import { getStore, uid } from "@/lib/db/store";
import { addXp } from "@/features/auth/services/user.service";
import type { DbLesson, DbProgress, ProgressStatus } from "@/lib/db/types";

export function getLessonWithCategory(lesson: DbLesson) {
  // Categories always available from memory seed ids (mirrored in Postgres seed)
  const cat =
    getStore().categories.find((c) => c.id === lesson.categoryId) ?? null;
  return {
    ...lesson,
    categorySlug: cat?.slug ?? "grammar",
    categoryTitle: cat?.title ?? "Урок",
  };
}

export function listPublishedLessons() {
  return getStore()
    .lessons.filter((l) => l.published)
    .map(getLessonWithCategory);
}

export function getLessonBySlug(slug: string) {
  const lesson = getStore().lessons.find((l) => l.slug === slug && l.published);
  return lesson ? getLessonWithCategory(lesson) : null;
}

export function getLessonById(id: string) {
  const lesson = getStore().lessons.find((l) => l.id === id);
  return lesson ? getLessonWithCategory(lesson) : null;
}

export function getLessonsByCategorySlug(slug: string) {
  const cat = getStore().categories.find((c) => c.slug === slug);
  if (!cat) return [];
  return getStore()
    .lessons.filter((l) => l.categoryId === cat.id && l.published)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(getLessonWithCategory);
}

export function getPopularLessons(limit = 6) {
  return listPublishedLessons()
    .filter((l) => l.isPopular)
    .slice(0, limit);
}

export function getCategories() {
  return getStore()
    .categories.filter((c) => c.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getCategoryBySlug(slug: string) {
  return getStore().categories.find((c) => c.slug === slug && c.published) ?? null;
}

function mapProgress(p: {
  id: string;
  userId: string;
  lessonId: string;
  status: ProgressStatus | string;
  percent: number;
  startedAt: Date | string;
  lastAccessAt: Date | string;
  completedAt: Date | string | null;
}): DbProgress {
  return {
    id: p.id,
    userId: p.userId,
    lessonId: p.lessonId,
    status: p.status as ProgressStatus,
    percent: p.percent,
    startedAt:
      typeof p.startedAt === "string" ? p.startedAt : p.startedAt.toISOString(),
    lastAccessAt:
      typeof p.lastAccessAt === "string"
        ? p.lastAccessAt
        : p.lastAccessAt.toISOString(),
    completedAt: p.completedAt
      ? typeof p.completedAt === "string"
        ? p.completedAt
        : p.completedAt.toISOString()
      : null,
  };
}

export async function recordLessonOpen(userId: string, lessonId: string) {
  if (useMemoryDb()) {
    const store = getStore();
    store.history.unshift({
      id: uid("hist"),
      userId,
      lessonId,
      openedAt: new Date().toISOString(),
    });
    const others = store.history.filter((h) => h.userId !== userId);
    const mine = store.history
      .filter((h) => h.userId === userId)
      .sort((a, b) => +new Date(b.openedAt) - +new Date(a.openedAt))
      .slice(0, 50);
    store.history = [...others, ...mine];

    let progress = store.progress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    if (!progress) {
      progress = {
        id: uid("prog"),
        userId,
        lessonId,
        status: "STARTED",
        percent: 5,
        startedAt: new Date().toISOString(),
        lastAccessAt: new Date().toISOString(),
        completedAt: null,
      };
      store.progress.push(progress);
    } else if (progress.status !== "COMPLETED") {
      progress.status = progress.percent > 5 ? "IN_PROGRESS" : "STARTED";
      progress.lastAccessAt = new Date().toISOString();
    } else {
      progress.lastAccessAt = new Date().toISOString();
    }
    return progress;
  }

  // Read-first: avoid writes on every page view when progress already exists
  const existing = await prisma.userProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
    select: {
      id: true,
      userId: true,
      lessonId: true,
      status: true,
      percent: true,
      startedAt: true,
      lastAccessAt: true,
      completedAt: true,
    },
  });

  if (existing) {
    const staleMs = Date.now() - existing.lastAccessAt.getTime();
    // Touch at most once per 10 minutes — keeps opens cheap
    if (staleMs < 600_000) {
      return mapProgress(existing);
    }
    return mapProgress(
      await prisma.userProgress.update({
        where: { id: existing.id },
        data: {
          lastAccessAt: new Date(),
          status:
            existing.status === "COMPLETED"
              ? "COMPLETED"
              : existing.percent > 5
                ? "IN_PROGRESS"
                : "STARTED",
        },
      })
    );
  }

  // First open: history + progress (2 writes)
  await prisma.lessonHistory
    .create({ data: { userId, lessonId } })
    .catch(() => null);
  return mapProgress(
    await prisma.userProgress.create({
      data: {
        userId,
        lessonId,
        status: "STARTED",
        percent: 5,
      },
    })
  );
}

/** Page load: progress + favorite in one round-trip pair (no history write). */
export async function getLessonUserState(userId: string, lessonId: string) {
  if (useMemoryDb()) {
    const store = getStore();
    const progress =
      store.progress.find(
        (p) => p.userId === userId && p.lessonId === lessonId
      ) ?? null;
    const fav = store.favorites.some(
      (f) => f.userId === userId && f.lessonId === lessonId
    );
    return { progress, isFavorite: fav };
  }

  const [row, fav] = await Promise.all([
    prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    }),
    prisma.favorite.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { id: true },
    }),
  ]);

  return {
    progress: row ? mapProgress(row) : null,
    isFavorite: Boolean(fav),
  };
}

export async function getLessonProgress(userId: string, lessonId: string) {
  if (useMemoryDb()) {
    return (
      getStore().progress.find(
        (p) => p.userId === userId && p.lessonId === lessonId
      ) ?? null
    );
  }
  const row = await prisma.userProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });
  return row ? mapProgress(row) : null;
}

export async function updateProgress(
  userId: string,
  lessonId: string,
  status: ProgressStatus,
  percent?: number
) {
  if (useMemoryDb()) {
    const store = getStore();
    const lesson = store.lessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error("Урок не найден");

    let progress = store.progress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    const now = new Date().toISOString();
    const wasCompleted = progress?.status === "COMPLETED";

    if (!progress) {
      progress = {
        id: uid("prog"),
        userId,
        lessonId,
        status: "STARTED",
        percent: 0,
        startedAt: now,
        lastAccessAt: now,
        completedAt: null,
      };
      store.progress.push(progress);
    }

    progress.status = status;
    progress.lastAccessAt = now;
    if (typeof percent === "number") {
      progress.percent = Math.min(100, Math.max(0, percent));
    }

    if (status === "COMPLETED" && !wasCompleted) {
      progress.percent = 100;
      progress.completedAt = now;
      const user = await addXp(userId, lesson.xpReward, 1);
      const catLessons = store.lessons.filter(
        (l) => l.categoryId === lesson.categoryId && l.published
      );
      const sectionComplete =
        catLessons.length > 0 &&
        catLessons.every((l) =>
          store.progress.some(
            (p) =>
              p.userId === userId &&
              p.lessonId === l.id &&
              p.status === "COMPLETED"
          )
        );
      return {
        progress,
        awardedXp: lesson.xpReward,
        unlocked: [] as string[],
        sectionComplete,
        level: user?.level ?? 1,
        totalXp: user?.xp ?? 0,
      };
    }

    if (status === "IN_PROGRESS" && progress.percent < 50) {
      progress.percent = 50;
    }

    return {
      progress,
      awardedXp: 0,
      unlocked: [] as string[],
      sectionComplete: false,
      level: 0,
      totalXp: 0,
    };
  }

  // Catalog lives in memory with stable IDs mirrored in Postgres seed
  const lesson = getStore().lessons.find((l) => l.id === lessonId);
  if (!lesson) throw new Error("Урок не найден");

  const existing = await prisma.userProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId } },
  });
  const wasCompleted = existing?.status === "COMPLETED";
  const nextPercent =
    status === "COMPLETED"
      ? 100
      : typeof percent === "number"
        ? Math.min(100, Math.max(0, percent))
        : existing?.percent ?? 0;

  const progress = mapProgress(
    existing
      ? await prisma.userProgress.update({
          where: { id: existing.id },
          data: {
            status,
            percent: nextPercent,
            lastAccessAt: new Date(),
            completedAt:
              status === "COMPLETED" ? new Date() : existing.completedAt,
          },
        })
      : await prisma.userProgress.create({
          data: {
            userId,
            lessonId,
            status,
            percent: nextPercent || (status === "IN_PROGRESS" ? 50 : 5),
            completedAt: status === "COMPLETED" ? new Date() : null,
          },
        })
  );

  if (status === "COMPLETED" && !wasCompleted) {
    const user = await addXp(userId, lesson.xpReward, 1);
    // section complete: memory catalog + one count
    const catIds = getStore()
      .lessons.filter(
        (l) => l.categoryId === lesson.categoryId && l.published
      )
      .map((l) => l.id);
    const done =
      catIds.length === 0
        ? 0
        : await prisma.userProgress.count({
            where: {
              userId,
              status: "COMPLETED",
              lessonId: { in: catIds },
            },
          });
    return {
      progress,
      awardedXp: lesson.xpReward,
      unlocked: [] as string[],
      sectionComplete: catIds.length > 0 && done >= catIds.length,
      level: user?.level ?? 1,
      totalXp: user?.xp ?? 0,
      userId,
      shouldEvaluateAchievements: true as const,
    };
  }

  return {
    progress,
    awardedXp: 0,
    unlocked: [] as string[],
    sectionComplete: false,
    level: 0,
    totalXp: 0,
    userId,
    shouldEvaluateAchievements: false as const,
  };
}

/** One query: continue lesson + recommendations for home. */
export async function getHomeLearningState(userId: string, limit = 4) {
  const published = listPublishedLessons();
  if (useMemoryDb()) {
    const store = getStore();
    const mine = store.progress
      .filter((p) => p.userId === userId)
      .sort((a, b) => +new Date(b.lastAccessAt) - +new Date(a.lastAccessAt));
    const cont = mine.find(
      (p) => p.status === "STARTED" || p.status === "IN_PROGRESS"
    );
    const completed = new Set(
      mine.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId)
    );
    const continueData =
      cont && getLessonById(cont.lessonId)
        ? { lesson: getLessonById(cont.lessonId)!, progress: cont }
        : null;
    const recommendations = published
      .filter((l) => !completed.has(l.id))
      .slice(0, limit);
    return { continueData, recommendations };
  }

  const rows = await prisma.userProgress.findMany({
    where: { userId },
    select: {
      lessonId: true,
      status: true,
      percent: true,
      lastAccessAt: true,
      startedAt: true,
      completedAt: true,
      id: true,
      userId: true,
    },
    orderBy: { lastAccessAt: "desc" },
  });

  const cont = rows.find(
    (p) => p.status === "STARTED" || p.status === "IN_PROGRESS"
  );
  const completed = new Set(
    rows.filter((p) => p.status === "COMPLETED").map((p) => p.lessonId)
  );
  const continueData =
    cont && getLessonById(cont.lessonId)
      ? {
          lesson: getLessonById(cont.lessonId)!,
          progress: mapProgress(cont),
        }
      : null;
  const recommendations = published
    .filter((l) => !completed.has(l.id))
    .slice(0, limit);

  return { continueData, recommendations };
}

export async function getContinueLesson(userId: string) {
  const { continueData } = await getHomeLearningState(userId, 1);
  return continueData;
}

export async function getRecommendations(userId?: string | null, limit = 4) {
  if (!userId) {
    return listPublishedLessons()
      .filter((l) => l.isPopular)
      .slice(0, limit);
  }
  const { recommendations } = await getHomeLearningState(userId, limit);
  return recommendations;
}

export async function getRecentHistory(userId: string, limit = 6) {
  if (useMemoryDb()) {
    const hist = getStore()
      .history.filter((h) => h.userId === userId)
      .sort((a, b) => +new Date(b.openedAt) - +new Date(a.openedAt))
      .slice(0, limit);
    return hist
      .map((h) => {
        const lesson = getLessonById(h.lessonId);
        return lesson ? { ...h, lesson } : null;
      })
      .filter(Boolean);
  }

  const hist = await prisma.lessonHistory.findMany({
    where: { userId },
    orderBy: { openedAt: "desc" },
    take: limit,
  });
  return hist
    .map((h) => {
      const lesson = getLessonById(h.lessonId);
      return lesson
        ? {
            id: h.id,
            userId: h.userId,
            lessonId: h.lessonId,
            openedAt: h.openedAt.toISOString(),
            lesson,
          }
        : null;
    })
    .filter(Boolean);
}

export async function getCourseCompletion(userId: string) {
  const total = listPublishedLessons().length;
  if (useMemoryDb()) {
    const completed = getStore().progress.filter(
      (p) => p.userId === userId && p.status === "COMPLETED"
    ).length;
    return {
      total,
      completed,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  }

  const completed = await prisma.userProgress.count({
    where: { userId, status: "COMPLETED" },
  });
  return {
    total,
    completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export async function getUserProgress(userId: string) {
  if (useMemoryDb()) {
    return getStore().progress.filter((p) => p.userId === userId);
  }
  const rows = await prisma.userProgress.findMany({ where: { userId } });
  return rows.map(mapProgress);
}
