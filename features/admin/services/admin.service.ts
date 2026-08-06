import { prisma } from "@/lib/db/prisma";
import { Prisma } from "@prisma/client";
import { isMemoryDb } from "@/lib/db/config";
import { getStore, uid } from "@/lib/db/store";
import {
  applyArticleToMemory,
  applyCategoryToMemory,
  applyLessonToMemory,
  applyQuizToMemory,
  ensureCatalogSynced,
} from "@/lib/db/catalog-sync";
import { invalidateUserCache } from "@/lib/db/user-cache";
import type {
  ContentLevel,
  DbArticle,
  DbCategory,
  DbLesson,
  DbQuiz,
  QuizQuestion,
  SubscriptionTier,
} from "@/lib/db/types";

export async function adminStats() {
  if (isMemoryDb()) {
    const store = getStore();
    return {
      users: store.users.length,
      lessons: store.lessons.length,
      articles: store.articles.length,
      words: store.words.length,
      premiumUsers: store.users.filter((u) => u.subscription === "PREMIUM")
        .length,
      completedLessons: store.progress.filter((p) => p.status === "COMPLETED")
        .length,
    };
  }

  const [users, premiumUsers, lessons, articles, words, completedLessons] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { subscription: "PREMIUM" } }),
      prisma.lesson.count(),
      prisma.article.count(),
      prisma.word.count(),
      prisma.userProgress.count({ where: { status: "COMPLETED" } }),
    ]);

  return {
    users,
    lessons,
    articles,
    words,
    premiumUsers,
    completedLessons,
  };
}

export async function adminListUsers() {
  if (isMemoryDb()) {
    return getStore()
      .users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        subscription: u.subscription as SubscriptionTier,
        xp: u.xp,
        level: u.level,
        streak: u.streak,
        createdAt: u.createdAt,
      }))
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      subscription: true,
      xp: true,
      level: true,
      streak: true,
      createdAt: true,
    },
  });

  return users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    subscription: u.subscription as SubscriptionTier,
    xp: u.xp,
    level: u.level,
    streak: u.streak,
    createdAt: u.createdAt.toISOString(),
  }));
}

export async function adminListLessons() {
  await ensureCatalogSynced();
  return getStore()
    .lessons.slice()
    .sort(
      (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)
    )
    .map((l) => ({
      ...l,
      hasQuiz: getStore().quizzes.some((q) => q.lessonId === l.id),
    }));
}

export async function adminListArticles() {
  await ensureCatalogSynced();
  return getStore()
    .articles.slice()
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
}

export async function adminUpsertLesson(input: {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  categoryId: string;
  level: ContentLevel;
  readingTime: number;
  isPremium: boolean;
  isPopular: boolean;
  published: boolean;
  xpReward: number;
}) {
  const store = getStore();
  const slug = input.slug.trim().toLowerCase().replace(/\s+/g, "-");

  if (isMemoryDb()) {
    if (input.id) {
      const lesson = store.lessons.find((l) => l.id === input.id);
      if (!lesson) throw new Error("Урок не найден");
      Object.assign(lesson, { ...input, slug });
      return lesson;
    }
    const lesson: DbLesson = {
      id: uid("lesson"),
      slug,
      title: input.title,
      description: input.description,
      content: input.content,
      level: input.level,
      readingTime: input.readingTime,
      xpReward: input.xpReward,
      isPremium: input.isPremium,
      isPopular: input.isPopular,
      published: input.published,
      sortOrder: store.lessons.length + 1,
      categoryId: input.categoryId,
      publishedAt: new Date().toISOString(),
    };
    store.lessons.push(lesson);
    return lesson;
  }

  const existingBySlug = await prisma.lesson.findUnique({ where: { slug } });
  const id = input.id || existingBySlug?.id;

  const row = id
    ? await prisma.lesson.update({
        where: { id },
        data: {
          title: input.title,
          slug,
          description: input.description,
          content: input.content,
          categoryId: input.categoryId,
          level: input.level,
          readingTime: input.readingTime,
          isPremium: input.isPremium,
          isPopular: input.isPopular,
          published: input.published,
          xpReward: input.xpReward,
        },
      })
    : await prisma.lesson.create({
        data: {
          title: input.title,
          slug,
          description: input.description,
          content: input.content,
          categoryId: input.categoryId,
          level: input.level,
          readingTime: input.readingTime,
          isPremium: input.isPremium,
          isPopular: input.isPopular,
          published: input.published,
          xpReward: input.xpReward,
          sortOrder: (await prisma.lesson.count()) + 1,
        },
      });

  const lesson: DbLesson = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    content: row.content,
    level: row.level,
    readingTime: row.readingTime,
    xpReward: row.xpReward,
    isPremium: row.isPremium,
    isPopular: row.isPopular,
    published: row.published,
    sortOrder: row.sortOrder,
    categoryId: row.categoryId,
    publishedAt: row.publishedAt.toISOString(),
  };
  applyLessonToMemory(lesson);
  return lesson;
}

export async function adminUpsertQuiz(input: {
  lessonId: string;
  xpReward: number;
  questions: QuizQuestion[];
}) {
  if (input.questions.length < 1) {
    throw new Error("Нужен хотя бы 1 вопрос");
  }
  for (const q of input.questions) {
    if (!q.prompt.trim()) throw new Error("Укажите текст вопроса");
    if (q.options.length < 2) throw new Error("Мин. 2 варианта ответа");
    if (q.options.some((o) => !o.trim())) {
      throw new Error("Все варианты ответов должны быть заполнены");
    }
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      throw new Error("Неверный номер правильного ответа");
    }
  }

  const quiz: DbQuiz = {
    id: `quiz_${input.lessonId}`,
    lessonId: input.lessonId,
    xpReward: input.xpReward,
    questions: input.questions.map((q, i) => ({
      ...q,
      id: q.id || `q${i + 1}_${input.lessonId}`,
    })),
  };

  if (isMemoryDb()) {
    applyQuizToMemory(quiz);
    return quiz;
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: input.lessonId },
  });
  if (!lesson) throw new Error("Урок не найден в БД");

  await prisma.quiz.upsert({
    where: { lessonId: input.lessonId },
    create: {
      id: quiz.id,
      lessonId: input.lessonId,
      xpReward: input.xpReward,
      questions: quiz.questions as unknown as Prisma.InputJsonValue,
    },
    update: {
      xpReward: input.xpReward,
      questions: quiz.questions as unknown as Prisma.InputJsonValue,
    },
  });
  applyQuizToMemory(quiz);
  return quiz;
}

export async function adminUpsertArticle(input: {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  author: string;
  level?: ContentLevel | null;
  published: boolean;
  readingTime: number;
}) {
  const store = getStore();
  const slug = input.slug.trim().toLowerCase().replace(/\s+/g, "-");
  const author = input.author?.trim() || "Имя Фамилия";
  const level = input.level ?? "A2";

  if (isMemoryDb()) {
    if (input.id) {
      const article = store.articles.find((a) => a.id === input.id);
      if (!article) throw new Error("Статья не найдена");
      Object.assign(article, {
        title: input.title,
        slug,
        description: input.description,
        content: input.content,
        category: input.category,
        author,
        level,
        published: input.published,
        readingTime: input.readingTime,
      });
      return article;
    }
    const article: DbArticle = {
      id: uid("art"),
      slug,
      title: input.title,
      description: input.description,
      content: input.content,
      category: input.category,
      author,
      level,
      readingTime: input.readingTime,
      published: input.published,
      publishedAt: new Date().toISOString(),
    };
    store.articles.push(article);
    return article;
  }

  const existingBySlug = await prisma.article.findUnique({ where: { slug } });
  const id = input.id || existingBySlug?.id;

  const row = id
    ? await prisma.article.update({
        where: { id },
        data: {
          title: input.title,
          slug,
          description: input.description,
          content: input.content,
          category: input.category,
          author,
          level,
          published: input.published,
          readingTime: input.readingTime,
        },
      })
    : await prisma.article.create({
        data: {
          title: input.title,
          slug,
          description: input.description,
          content: input.content,
          category: input.category,
          author,
          level,
          published: input.published,
          readingTime: input.readingTime,
        },
      });

  const article: DbArticle = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    content: row.content,
    category: row.category,
    author: row.author,
    level: row.level,
    readingTime: row.readingTime,
    published: row.published,
    publishedAt: row.publishedAt.toISOString(),
  };
  applyArticleToMemory(article);
  return article;
}

export async function adminSetUserSubscription(
  userId: string,
  subscription: "FREE" | "PREMIUM"
) {
  if (isMemoryDb()) {
    const user = getStore().users.find((u) => u.id === userId);
    if (!user) throw new Error("Пользователь не найден");
    user.subscription = subscription;
    user.updatedAt = new Date().toISOString();
    if (subscription === "PREMIUM") {
      user.subscriptionExpiresAt = new Date(
        Date.now() + 365 * 86400000
      ).toISOString();
    } else {
      user.subscriptionExpiresAt = null;
    }
    return user;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      subscription,
      subscriptionExpiresAt:
        subscription === "PREMIUM"
          ? new Date(Date.now() + 365 * 86400000)
          : null,
    },
  });
  invalidateUserCache(userId);
  return updated;
}

export async function adminDeleteUser(
  userId: string,
  confirmText: string,
  actorId: string
) {
  if (confirmText.trim() !== "delete") {
    throw new Error("Для подтверждения введите слово delete");
  }
  if (userId === actorId) {
    throw new Error("Нельзя удалить свой аккаунт");
  }

  if (isMemoryDb()) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) throw new Error("Пользователь не найден");
    if (user.role === "ADMIN") {
      throw new Error("Нельзя удалить администратора");
    }
    store.users = store.users.filter((u) => u.id !== userId);
    store.progress = store.progress.filter((p) => p.userId !== userId);
    store.favorites = store.favorites.filter((f) => f.userId !== userId);
    store.history = store.history.filter((h) => h.userId !== userId);
    store.comments = store.comments.filter((c) => c.userId !== userId);
    store.commentLikes = store.commentLikes.filter((l) => l.userId !== userId);
    store.ratings = store.ratings.filter((r) => r.userId !== userId);
    store.userWords = store.userWords.filter((w) => w.userId !== userId);
    store.userAchievements = store.userAchievements.filter(
      (a) => a.userId !== userId
    );
    store.dailyStats = store.dailyStats.filter((d) => d.userId !== userId);
    return { ok: true };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Пользователь не найден");
  if (user.role === "ADMIN") {
    throw new Error("Нельзя удалить администратора");
  }

  await prisma.user.delete({ where: { id: userId } });
  invalidateUserCache(userId);
  return { ok: true };
}

export async function adminUpsertCategory(input: {
  id?: string;
  title: string;
  titleEn: string;
  slug: string;
  description: string;
  icon: string;
}) {
  const store = getStore();
  const slug = input.slug.trim().toLowerCase().replace(/\s+/g, "-");

  if (isMemoryDb()) {
    if (input.id) {
      const cat = store.categories.find((c) => c.id === input.id);
      if (!cat) throw new Error("Категория не найдена");
      Object.assign(cat, { ...input, slug });
      return cat;
    }
    const cat: DbCategory = {
      id: uid("cat"),
      slug,
      title: input.title,
      titleEn: input.titleEn,
      description: input.description,
      icon: input.icon,
      color: "from-teal-500/15 to-cyan-500/10",
      sortOrder: store.categories.length + 1,
      published: true,
    };
    store.categories.push(cat);
    return cat;
  }

  const existingBySlug = await prisma.category.findUnique({ where: { slug } });
  const id = input.id || existingBySlug?.id;

  const row = id
    ? await prisma.category.update({
        where: { id },
        data: {
          title: input.title,
          titleEn: input.titleEn,
          slug,
          description: input.description,
          icon: input.icon,
        },
      })
    : await prisma.category.create({
        data: {
          title: input.title,
          titleEn: input.titleEn,
          slug,
          description: input.description,
          icon: input.icon,
          color: "from-teal-500/15 to-cyan-500/10",
          sortOrder: (await prisma.category.count()) + 1,
          published: true,
        },
      });

  const cat: DbCategory = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    titleEn: row.titleEn,
    description: row.description,
    icon: row.icon,
    color: row.color,
    sortOrder: row.sortOrder,
    published: row.published,
  };
  applyCategoryToMemory(cat);
  return cat;
}
