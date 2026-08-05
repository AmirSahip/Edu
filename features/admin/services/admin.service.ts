import { getStore, uid } from "@/lib/db/store";
import type { ContentLevel, DbArticle, DbLesson } from "@/lib/db/types";

export function adminStats() {
  const store = getStore();
  return {
    users: store.users.length,
    lessons: store.lessons.length,
    articles: store.articles.length,
    words: store.words.length,
    premiumUsers: store.users.filter((u) => u.subscription === "PREMIUM").length,
    completedLessons: store.progress.filter((p) => p.status === "COMPLETED").length,
  };
}

export function adminListUsers() {
  return getStore().users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    subscription: u.subscription,
    xp: u.xp,
    level: u.level,
    streak: u.streak,
  }));
}

export function adminUpsertLesson(input: {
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
  if (input.id) {
    const lesson = store.lessons.find((l) => l.id === input.id);
    if (!lesson) throw new Error("Урок не найден");
    Object.assign(lesson, {
      title: input.title,
      slug: input.slug,
      description: input.description,
      content: input.content,
      categoryId: input.categoryId,
      level: input.level,
      readingTime: input.readingTime,
      isPremium: input.isPremium,
      isPopular: input.isPopular,
      published: input.published,
      xpReward: input.xpReward,
    });
    return lesson;
  }
  const lesson: DbLesson = {
    id: uid("lesson"),
    slug: input.slug,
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

export function adminUpsertArticle(input: {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  published: boolean;
  readingTime: number;
}) {
  const store = getStore();
  if (input.id) {
    const article = store.articles.find((a) => a.id === input.id);
    if (!article) throw new Error("Статья не найдена");
    Object.assign(article, input);
    return article;
  }
  const article: DbArticle = {
    id: uid("art"),
    slug: input.slug,
    title: input.title,
    description: input.description,
    content: input.content,
    category: input.category,
    author: "Имя Фамилия",
    level: "A2",
    readingTime: input.readingTime,
    published: input.published,
    publishedAt: new Date().toISOString(),
  };
  store.articles.push(article);
  return article;
}

export function adminSetUserSubscription(
  userId: string,
  subscription: "FREE" | "PREMIUM"
) {
  const user = getStore().users.find((u) => u.id === userId);
  if (!user) throw new Error("Пользователь не найден");
  user.subscription = subscription;
  user.updatedAt = new Date().toISOString();
  return user;
}

export function adminUpsertCategory(input: {
  id?: string;
  title: string;
  titleEn: string;
  slug: string;
  description: string;
  icon: string;
}) {
  const store = getStore();
  if (input.id) {
    const cat = store.categories.find((c) => c.id === input.id);
    if (!cat) throw new Error("Категория не найдена");
    Object.assign(cat, input);
    return cat;
  }
  const cat = {
    id: uid("cat"),
    slug: input.slug,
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
