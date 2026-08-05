import { getStore, uid } from "@/lib/db/store";
import { addXp, evaluateAchievements } from "@/features/auth/services/user.service";
import type { DbLesson, ProgressStatus } from "@/lib/db/types";

export function getLessonWithCategory(lesson: DbLesson) {
  const cat = getStore().categories.find((c) => c.id === lesson.categoryId);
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

export async function recordLessonOpen(userId: string, lessonId: string) {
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

export async function updateProgress(
  userId: string,
  lessonId: string,
  status: ProgressStatus,
  percent?: number
) {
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

  let awardedXp = 0;
  let unlocked: string[] = [];
  let sectionComplete = false;

  if (status === "COMPLETED" && !wasCompleted) {
    progress.percent = 100;
    progress.completedAt = now;
    const user = await addXp(userId, lesson.xpReward, 1);
    awardedXp = lesson.xpReward;
    unlocked = await evaluateAchievements(userId);

    const catLessons = store.lessons.filter(
      (l) => l.categoryId === lesson.categoryId && l.published
    );
    sectionComplete =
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
      awardedXp,
      unlocked,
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

export function getUserProgress(userId: string) {
  return getStore().progress.filter((p) => p.userId === userId);
}

export function getContinueLesson(userId: string) {
  const items = getStore()
    .progress.filter(
      (p) =>
        p.userId === userId &&
        (p.status === "STARTED" || p.status === "IN_PROGRESS")
    )
    .sort((a, b) => +new Date(b.lastAccessAt) - +new Date(a.lastAccessAt));
  const top = items[0];
  if (!top) return null;
  const lesson = getLessonById(top.lessonId);
  if (!lesson) return null;
  return { lesson, progress: top };
}

export function getRecommendations(userId?: string | null, limit = 4) {
  const lessons = listPublishedLessons();
  if (!userId) return lessons.filter((l) => l.isPopular).slice(0, limit);

  const completed = new Set(
    getStore()
      .progress.filter((p) => p.userId === userId && p.status === "COMPLETED")
      .map((p) => p.lessonId)
  );
  return lessons.filter((l) => !completed.has(l.id)).slice(0, limit);
}

export function getRecentHistory(userId: string, limit = 6) {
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

export function getCourseCompletion(userId: string) {
  const total = listPublishedLessons().length;
  const completed = getStore().progress.filter(
    (p) => p.userId === userId && p.status === "COMPLETED"
  ).length;
  return {
    total,
    completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
