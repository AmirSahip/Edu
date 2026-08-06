import bcrypt from "bcryptjs";
import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { isMemoryDb } from "@/lib/db/config";
import {
  getCachedUser,
  getCachedUserByEmail,
  setCachedUser,
  invalidateUserCache,
} from "@/lib/db/user-cache";
import { getStore, todayKey, uid } from "@/lib/db/store";
import {
  levelFromXp,
  xpProgressInLevel,
  type DbUser,
  type Role,
  type SubscriptionTier,
} from "@/lib/db/types";

function mapUser(u: {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  image: string | null;
  role: Role;
  subscription: SubscriptionTier;
  subscriptionExpiresAt: Date | null;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): DbUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    passwordHash: u.passwordHash,
    image: u.image,
    role: u.role,
    subscription: u.subscription,
    subscriptionExpiresAt: u.subscriptionExpiresAt?.toISOString() ?? null,
    xp: u.xp,
    level: u.level,
    streak: u.streak,
    lastActiveDate: u.lastActiveDate?.toISOString().slice(0, 10) ?? null,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  };
}

export async function findUserByEmail(email: string) {
  if (isMemoryDb()) {
    return (
      getStore().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }
  const cached = getCachedUserByEmail(email);
  if (cached) return cached;
  const u = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!u) return null;
  const mapped = mapUser(u);
  setCachedUser(mapped);
  return mapped;
}

export async function findUserById(id: string) {
  if (isMemoryDb()) {
    return getStore().users.find((u) => u.id === id) ?? null;
  }
  const cached = getCachedUser(id);
  if (cached) return cached;
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) return null;
  const mapped = mapUser(u);
  setCachedUser(mapped);
  return mapped;
}

/**
 * Ensure JWT subject exists in persistent store (Postgres or memory).
 * Cached ~90s per instance to avoid extra SELECT on every page.
 */
export async function ensureUserFromSession(input: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: Role | string;
  subscription?: SubscriptionTier | string;
}) {
  if (isMemoryDb()) {
    const existing = await findUserById(input.id);
    if (existing) return existing;
    const email = (input.email ?? `${input.id}@session.local`).toLowerCase();
    const byEmail = await findUserByEmail(email);
    if (byEmail) {
      byEmail.id = input.id;
      return byEmail;
    }
    const now = new Date().toISOString();
    const user: DbUser = {
      id: input.id,
      email,
      name: input.name?.trim() || "Ученик",
      passwordHash: await bcrypt.hash(uid("tmp"), 6),
      image: input.image ?? null,
      role: input.role === "ADMIN" ? "ADMIN" : "USER",
      subscription: input.subscription === "PREMIUM" ? "PREMIUM" : "FREE",
      subscriptionExpiresAt: null,
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      createdAt: now,
      updatedAt: now,
    };
    getStore().users.push(user);
    return user;
  }

  const cached = getCachedUser(input.id);
  if (cached) return cached;

  const email = (input.email ?? `${input.id}@session.local`).toLowerCase();

  const byId = await prisma.user.findUnique({ where: { id: input.id } });
  if (byId) {
    const mapped = mapUser(byId);
    setCachedUser(mapped);
    return mapped;
  }

  if (input.email) {
    const byEmail = await prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      const mapped = mapUser(byEmail);
      setCachedUser(mapped);
      return mapped;
    }
  }

  const created = await prisma.user.create({
    data: {
      id: input.id,
      email,
      name: input.name?.trim() || "Ученик",
      passwordHash: await bcrypt.hash(uid("tmp"), 6),
      image: input.image ?? null,
      role: input.role === "ADMIN" ? "ADMIN" : "USER",
      subscription: input.subscription === "PREMIUM" ? "PREMIUM" : "FREE",
    },
  });
  const mapped = mapUser(created);
  setCachedUser(mapped);
  return mapped;
}

/** Dedupes within one RSC render (layout + page). */
export const ensureUserCached = cache(
  async (input: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
    role?: Role | string;
    subscription?: SubscriptionTier | string;
  }) => ensureUserFromSession(input)
);

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
}) {
  const email = input.email.toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);

  if (isMemoryDb()) {
    const store = getStore();
    if (store.users.some((u) => u.email === email)) {
      throw new Error("Пользователь с таким email уже существует");
    }
    const now = new Date().toISOString();
    const user: DbUser = {
      id: uid("user"),
      email,
      name: input.name,
      passwordHash,
      image: null,
      role: "USER",
      subscription: "FREE",
      subscriptionExpiresAt: null,
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(user);
    return user;
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new Error("Пользователь с таким email уже существует");

  const created = await prisma.user.create({
    data: {
      email,
      name: input.name,
      passwordHash,
      role: "USER",
      subscription: "FREE",
    },
  });
  const mapped = mapUser(created);
  setCachedUser(mapped);
  return mapped;
}

export async function touchDailyActivity(userId: string) {
  if (isMemoryDb()) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return null;
    const today = todayKey();
    const yesterday = todayKey(new Date(Date.now() - 86400000));
    const last = user.lastActiveDate?.slice(0, 10) ?? null;
    if (last === today) return user;
    if (last === yesterday) user.streak += 1;
    else user.streak = 1;
    user.lastActiveDate = today;
    user.updatedAt = new Date().toISOString();
    return user;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const last = user.lastActiveDate
    ? user.lastActiveDate.toISOString().slice(0, 10)
    : null;

  if (last === today) {
    const mapped = mapUser(user);
    setCachedUser(mapped);
    return mapped;
  }

  const streak = last === yesterday ? user.streak + 1 : 1;
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      streak,
      lastActiveDate: new Date(`${today}T12:00:00.000Z`),
    },
  });
  const mapped = mapUser(updated);
  setCachedUser(mapped);
  return mapped;
}

/**
 * Fast XP path: at most 2 queries in parallel.
 * Achievements evaluated separately (defer with after()).
 */
export async function addXp(
  userId: string,
  amount: number,
  lessonsCompleted = 0
) {
  if (isMemoryDb()) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return null;
    user.xp += amount;
    user.level = levelFromXp(user.xp);
    user.updatedAt = new Date().toISOString();
    const today = todayKey();
    let day = store.dailyStats.find((d) => d.userId === userId && d.date === today);
    if (!day) {
      day = {
        id: uid("stat"),
        userId,
        date: today,
        xpEarned: 0,
        lessonsCompleted: 0,
      };
      store.dailyStats.push(day);
    }
    day.xpEarned += amount;
    day.lessonsCompleted += lessonsCompleted;
    await touchDailyActivity(userId);
    return user;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const last = user.lastActiveDate
    ? user.lastActiveDate.toISOString().slice(0, 10)
    : null;

  const xp = user.xp + amount;
  const level = levelFromXp(xp);
  const streakData =
    last === today
      ? {}
      : {
          streak: last === yesterday ? user.streak + 1 : 1,
          lastActiveDate: new Date(`${today}T12:00:00.000Z`),
        };

  const todayDate = new Date(`${today}T00:00:00.000Z`);

  const [updated] = await Promise.all([
    prisma.user.update({
      where: { id: userId },
      data: { xp, level, ...streakData },
    }),
    prisma.dailyStat.upsert({
      where: {
        userId_date: { userId, date: todayDate },
      },
      create: {
        userId,
        date: todayDate,
        xpEarned: amount,
        lessonsCompleted,
      },
      update: {
        xpEarned: { increment: amount },
        lessonsCompleted: { increment: lessonsCompleted },
      },
    }),
  ]);

  invalidateUserCache(userId);
  const mapped = mapUser(updated);
  setCachedUser(mapped);
  return mapped;
}

/**
 * Cheap achievement check using in-memory catalog + few counts.
 * Safe to run after response (after()).
 */
export async function evaluateAchievements(userId: string) {
  if (isMemoryDb()) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return [];
    const completed = store.progress.filter(
      (p) => p.userId === userId && p.status === "COMPLETED"
    ).length;
    const words = store.userWords.filter((w) => w.userId === userId).length;
    const tensesCat = store.categories.find((c) => c.slug === "tenses");
    const tenseLessons = tensesCat
      ? store.lessons.filter((l) => l.categoryId === tensesCat.id)
      : [];
    const allTensesDone =
      tenseLessons.length > 0 &&
      tenseLessons.every((l) =>
        store.progress.some(
          (p) =>
            p.userId === userId &&
            p.lessonId === l.id &&
            p.status === "COMPLETED"
        )
      );
    const unlocked: string[] = [];
    for (const ach of store.achievements) {
      const has = store.userAchievements.some(
        (ua) => ua.userId === userId && ua.achievementId === ach.id
      );
      if (has) continue;
      let ok = false;
      if (ach.slug === "first-lesson") ok = completed >= 1;
      if (ach.slug === "100-xp") ok = user.xp >= 100;
      if (ach.slug === "7-day-streak") ok = user.streak >= 7;
      if (ach.slug === "100-words") ok = words >= 100;
      if (ach.slug === "50-lessons") ok = completed >= 50;
      if (ach.slug === "all-tenses") ok = allTensesDone;
      if (ok) {
        store.userAchievements.push({
          id: uid("uach"),
          userId,
          achievementId: ach.id,
          unlockedAt: new Date().toISOString(),
        });
        unlocked.push(ach.slug);
      }
    }
    return unlocked;
  }

  const store = getStore();
  const achievements = store.achievements;
  if (!achievements.length) return [];

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { xp: true, streak: true },
  });
  if (!user) return [];

  const tensesCat = store.categories.find((c) => c.slug === "tenses");
  const tenseLessonIds = tensesCat
    ? store.lessons
        .filter((l) => l.categoryId === tensesCat.id && l.published)
        .map((l) => l.id)
    : [];

  const [completed, words, existing, tenseDone] = await Promise.all([
    prisma.userProgress.count({
      where: { userId, status: "COMPLETED" },
    }),
    prisma.userWord.count({ where: { userId } }),
    prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    }),
    tenseLessonIds.length
      ? prisma.userProgress.count({
          where: {
            userId,
            status: "COMPLETED",
            lessonId: { in: tenseLessonIds },
          },
        })
      : Promise.resolve(0),
  ]);

  const allTensesDone =
    tenseLessonIds.length > 0 && tenseDone >= tenseLessonIds.length;
  const existingIds = new Set(existing.map((e) => e.achievementId));
  const unlocked: string[] = [];
  const toCreate: { userId: string; achievementId: string }[] = [];

  for (const ach of achievements) {
    if (existingIds.has(ach.id)) continue;
    let ok = false;
    if (ach.slug === "first-lesson") ok = completed >= 1;
    if (ach.slug === "100-xp") ok = user.xp >= 100;
    if (ach.slug === "7-day-streak") ok = user.streak >= 7;
    if (ach.slug === "100-words") ok = words >= 100;
    if (ach.slug === "50-lessons") ok = completed >= 50;
    if (ach.slug === "all-tenses") ok = allTensesDone;
    if (ok) {
      toCreate.push({ userId, achievementId: ach.id });
      unlocked.push(ach.slug);
    }
  }

  if (toCreate.length) {
    await prisma.userAchievement.createMany({
      data: toCreate,
      skipDuplicates: true,
    });
  }
  return unlocked;
}

export function getPublicUser(user: DbUser) {
  const progress = xpProgressInLevel(user.xp);
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    role: user.role,
    subscription: user.subscription,
    subscriptionExpiresAt: user.subscriptionExpiresAt,
    xp: user.xp,
    level: user.level,
    streak: user.streak,
    lastActiveDate: user.lastActiveDate,
    xpProgress: progress,
  };
}

export type PublicUser = ReturnType<typeof getPublicUser>;
