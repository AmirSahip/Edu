import { prisma } from "@/lib/db/prisma";
import { isMemoryDb } from "@/lib/db/config";
import { getStore } from "@/lib/db/store";
import type {
  ContentLevel,
  DbArticle,
  DbCategory,
  DbLesson,
  DbQuiz,
  QuizQuestion,
} from "@/lib/db/types";

const globalCat = globalThis as unknown as {
  __catalogSyncedAt?: number;
};

const TTL_MS = 45_000;

export function invalidateCatalogCache() {
  globalCat.__catalogSyncedAt = 0;
}

function mapLesson(l: {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  level: ContentLevel | string;
  readingTime: number;
  xpReward: number;
  isPremium: boolean;
  isPopular: boolean;
  published: boolean;
  sortOrder: number;
  categoryId: string;
  publishedAt: Date | string;
}): DbLesson {
  return {
    id: l.id,
    slug: l.slug,
    title: l.title,
    description: l.description,
    content: l.content,
    level: l.level as ContentLevel,
    readingTime: l.readingTime,
    xpReward: l.xpReward,
    isPremium: l.isPremium,
    isPopular: l.isPopular,
    published: l.published,
    sortOrder: l.sortOrder,
    categoryId: l.categoryId,
    publishedAt:
      typeof l.publishedAt === "string"
        ? l.publishedAt
        : l.publishedAt.toISOString(),
  };
}

function mapCategory(c: {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  published: boolean;
}): DbCategory {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    titleEn: c.titleEn,
    description: c.description,
    icon: c.icon,
    color: c.color,
    sortOrder: c.sortOrder,
    published: c.published,
  };
}

function mapArticle(a: {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  author: string;
  level: ContentLevel | string | null;
  readingTime: number;
  published: boolean;
  publishedAt: Date | string;
}): DbArticle {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.description,
    content: a.content,
    category: a.category,
    author: a.author,
    level: (a.level as ContentLevel | null) ?? null,
    readingTime: a.readingTime,
    published: a.published,
    publishedAt:
      typeof a.publishedAt === "string"
        ? a.publishedAt
        : a.publishedAt.toISOString(),
  };
}

function mapQuiz(q: {
  id: string;
  lessonId: string;
  xpReward: number;
  questions: unknown;
}): DbQuiz {
  return {
    id: q.id,
    lessonId: q.lessonId,
    xpReward: q.xpReward,
    questions: (q.questions as QuizQuestion[]) ?? [],
  };
}

function upsertById<T extends { id: string }>(list: T[], item: T) {
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list[i] = item;
  else list.push(item);
}

/** Pull categories/lessons/articles/quizzes from Postgres into memory catalog. */
export async function ensureCatalogSynced() {
  if (isMemoryDb()) return;

  const now = Date.now();
  if (
    globalCat.__catalogSyncedAt &&
    now - globalCat.__catalogSyncedAt < TTL_MS
  ) {
    return;
  }

  try {
    const [categories, lessons, articles, quizzes] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.lesson.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.article.findMany({ orderBy: { publishedAt: "desc" } }),
      prisma.quiz.findMany(),
    ]);

    if (categories.length === 0 && lessons.length === 0) {
      globalCat.__catalogSyncedAt = now;
      return;
    }

    const store = getStore();
    for (const c of categories) upsertById(store.categories, mapCategory(c));
    for (const l of lessons) upsertById(store.lessons, mapLesson(l));
    for (const a of articles) upsertById(store.articles, mapArticle(a));
    for (const q of quizzes) {
      const mapped = mapQuiz(q);
      const byLesson = store.quizzes.findIndex((x) => x.lessonId === q.lessonId);
      if (byLesson >= 0) store.quizzes[byLesson] = mapped;
      else upsertById(store.quizzes, mapped);
    }

    globalCat.__catalogSyncedAt = now;
  } catch {
    // Keep seed on transient DB errors
  }
}

export function applyLessonToMemory(lesson: DbLesson) {
  upsertById(getStore().lessons, lesson);
  invalidateCatalogCache();
}

export function applyArticleToMemory(article: DbArticle) {
  upsertById(getStore().articles, article);
  invalidateCatalogCache();
}

export function applyCategoryToMemory(category: DbCategory) {
  upsertById(getStore().categories, category);
  invalidateCatalogCache();
}

export function applyQuizToMemory(quiz: DbQuiz) {
  const store = getStore();
  const i = store.quizzes.findIndex((q) => q.lessonId === quiz.lessonId);
  if (i >= 0) store.quizzes[i] = quiz;
  else store.quizzes.push(quiz);
  invalidateCatalogCache();
}
