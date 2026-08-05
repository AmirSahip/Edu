import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import { ensureSeeded } from "@/lib/db/seed-prisma";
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
  if (useMemoryDb()) {
    return (
      getStore().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }
  await ensureSeeded();
  const u = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  return u ? mapUser(u) : null;
}

export async function findUserById(id: string) {
  if (useMemoryDb()) {
    return getStore().users.find((u) => u.id === id) ?? null;
  }
  await ensureSeeded();
  const u = await prisma.user.findUnique({ where: { id } });
  return u ? mapUser(u) : null;
}

/**
 * Ensure JWT subject exists in persistent store (Postgres or memory).
 */
export async function ensureUserFromSession(input: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: Role | string;
  subscription?: SubscriptionTier | string;
}) {
  if (useMemoryDb()) {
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
      passwordHash: await bcrypt.hash(uid("tmp"), 8),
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

  await ensureSeeded();
  const email = (input.email ?? `${input.id}@session.local`).toLowerCase();

  const byId = await prisma.user.findUnique({ where: { id: input.id } });
  if (byId) return mapUser(byId);

  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (byEmail) return mapUser(byEmail);

  const created = await prisma.user.create({
    data: {
      id: input.id,
      email,
      name: input.name?.trim() || "Ученик",
      passwordHash: await bcrypt.hash(uid("tmp"), 8),
      image: input.image ?? null,
      role: input.role === "ADMIN" ? "ADMIN" : "USER",
      subscription: input.subscription === "PREMIUM" ? "PREMIUM" : "FREE",
    },
  });
  return mapUser(created);
}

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

  if (useMemoryDb()) {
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

  await ensureSeeded();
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
  return mapUser(created);
}

export async function touchDailyActivity(userId: string) {
  if (useMemoryDb()) {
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
    await evaluateAchievements(userId);
    return user;
  }

  await ensureSeeded();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const last = user.lastActiveDate
    ? user.lastActiveDate.toISOString().slice(0, 10)
    : null;

  if (last === today) return mapUser(user);

  const streak = last === yesterday ? user.streak + 1 : 1;
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      streak,
      lastActiveDate: new Date(`${today}T12:00:00.000Z`),
    },
  });
  await evaluateAchievements(userId);
  return mapUser(updated);
}

export async function addXp(
  userId: string,
  amount: number,
  lessonsCompleted = 0
) {
  if (useMemoryDb()) {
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
    await evaluateAchievements(userId);
    return user;
  }

  await ensureSeeded();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;

  const xp = user.xp + amount;
  const level = levelFromXp(xp);
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { xp, level },
  });

  const today = new Date(`${todayKey()}T00:00:00.000Z`);
  await prisma.dailyStat.upsert({
    where: {
      userId_date: { userId, date: today },
    },
    create: {
      userId,
      date: today,
      xpEarned: amount,
      lessonsCompleted,
    },
    update: {
      xpEarned: { increment: amount },
      lessonsCompleted: { increment: lessonsCompleted },
    },
  });

  await touchDailyActivity(userId);
  await evaluateAchievements(userId);
  return mapUser(updated);
}

export async function evaluateAchievements(userId: string) {
  if (useMemoryDb()) {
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

  await ensureSeeded();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return [];

  const completed = await prisma.userProgress.count({
    where: { userId, status: "COMPLETED" },
  });
  const words = await prisma.userWord.count({ where: { userId } });
  const tensesCat = await prisma.category.findUnique({
    where: { slug: "tenses" },
    include: { lessons: { where: { published: true } } },
  });
  let allTensesDone = false;
  if (tensesCat && tensesCat.lessons.length > 0) {
    const done = await prisma.userProgress.count({
      where: {
        userId,
        status: "COMPLETED",
        lessonId: { in: tensesCat.lessons.map((l) => l.id) },
      },
    });
    allTensesDone = done >= tensesCat.lessons.length;
  }

  const achievements = await prisma.achievement.findMany();
  const existing = await prisma.userAchievement.findMany({ where: { userId } });
  const existingIds = new Set(existing.map((e) => e.achievementId));
  const unlocked: string[] = [];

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
      await prisma.userAchievement.create({
        data: { userId, achievementId: ach.id },
      });
      unlocked.push(ach.slug);
    }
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
    xp: user.xp,
    level: user.level,
    streak: user.streak,
    lastActiveDate: user.lastActiveDate,
    xpProgress: progress,
  };
}

export type PublicUser = ReturnType<typeof getPublicUser>;
