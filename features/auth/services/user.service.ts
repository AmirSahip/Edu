import bcrypt from "bcryptjs";
import { getStore, todayKey, uid } from "@/lib/db/store";
import {
  levelFromXp,
  xpProgressInLevel,
  type DbUser,
  type Role,
  type SubscriptionTier,
} from "@/lib/db/types";

export async function findUserByEmail(email: string) {
  return (
    getStore().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
    null
  );
}

export async function findUserById(id: string) {
  return getStore().users.find((u) => u.id === id) ?? null;
}

/**
 * Reconstruct user row after memory-store reset / HMR while JWT is still valid.
 * Prevents dashboard → login → dashboard redirect loops.
 */
export async function ensureUserFromSession(input: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: Role | string;
  subscription?: SubscriptionTier | string;
}) {
  const existing = await findUserById(input.id);
  if (existing) return existing;

  const email = (input.email ?? `${input.id}@session.local`).toLowerCase();
  const byEmail = await findUserByEmail(email);
  if (byEmail) {
    // Align store id with JWT subject if the seed recreated demo accounts
    if (byEmail.id !== input.id) {
      byEmail.id = input.id;
    }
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
  const store = getStore();
  if (store.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error("Пользователь с таким email уже существует");
  }
  const now = new Date().toISOString();
  const user: DbUser = {
    id: uid("user"),
    email: input.email.toLowerCase(),
    name: input.name,
    passwordHash: await bcrypt.hash(input.password, 10),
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

export async function touchDailyActivity(userId: string) {
  const store = getStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return null;

  const today = todayKey();
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const last = user.lastActiveDate?.slice(0, 10) ?? null;

  if (last === today) return user;

  if (last === yesterday) {
    user.streak += 1;
  } else {
    user.streak = 1;
  }
  user.lastActiveDate = today;
  user.updatedAt = new Date().toISOString();
  await evaluateAchievements(userId);
  return user;
}

export async function addXp(userId: string, amount: number, lessonsCompleted = 0) {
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

export async function evaluateAchievements(userId: string) {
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
          p.userId === userId && p.lessonId === l.id && p.status === "COMPLETED"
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
