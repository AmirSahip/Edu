import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import { ensureSeeded } from "@/lib/db/seed-prisma";
import {
  ensureUserFromSession,
  getPublicUser,
} from "@/features/auth/services/user.service";
import {
  getCourseCompletion,
  getRecentHistory,
  listPublishedLessons,
} from "@/features/lessons/services/lesson.service";
import { listFavorites } from "@/features/progress/services/favorites.service";
import { getStore } from "@/lib/db/store";

export async function getDashboardData(sessionUser: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: string;
  subscription?: string;
}) {
  const user = await ensureUserFromSession(sessionUser);
  const userId = user.id;

  const completion = await getCourseCompletion(userId);
  const history = await getRecentHistory(userId, 6);
  const favorites = await listFavorites(userId);

  // Fresh user stats from source of truth
  const fresh = (await ensureUserFromSession(sessionUser))!;

  let allAchievements: {
    id: string;
    slug: string;
    title: string;
    description: string;
    icon: string;
    threshold: number;
    unlocked: boolean;
    unlockedAt?: string;
  }[] = [];
  let recentAchievements: unknown[] = [];
  let days: { date: string; xpEarned: number; lessonsCompleted: number }[] = [];

  if (useMemoryDb()) {
    const store = getStore();
    const achievements = store.userAchievements
      .filter((ua) => ua.userId === userId)
      .map((ua) => {
        const ach = store.achievements.find((a) => a.id === ua.achievementId);
        return ach ? { ...ua, achievement: ach } : null;
      })
      .filter(Boolean)
      .sort((a, b) => +new Date(b!.unlockedAt) - +new Date(a!.unlockedAt));

    allAchievements = store.achievements.map((a) => ({
      ...a,
      unlocked: achievements.some((ua) => ua!.achievementId === a.id),
      unlockedAt: achievements.find((ua) => ua!.achievementId === a.id)
        ?.unlockedAt,
    }));
    recentAchievements = achievements.slice(0, 4);

    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const found = store.dailyStats.find(
        (x) => x.userId === userId && x.date === d
      );
      days.push({
        date: d,
        xpEarned: found?.xpEarned ?? 0,
        lessonsCompleted: found?.lessonsCompleted ?? 0,
      });
    }
  } else {
    await ensureSeeded();
    const [defs, unlocked, daily] = await Promise.all([
      prisma.achievement.findMany(),
      prisma.userAchievement.findMany({
        where: { userId },
        include: { achievement: true },
        orderBy: { unlockedAt: "desc" },
      }),
      prisma.dailyStat.findMany({
        where: { userId },
        orderBy: { date: "asc" },
      }),
    ]);

    const unlockMap = new Map(
      unlocked.map((u) => [u.achievementId, u.unlockedAt.toISOString()])
    );
    allAchievements = defs.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      description: a.description,
      icon: a.icon,
      threshold: a.threshold,
      unlocked: unlockMap.has(a.id),
      unlockedAt: unlockMap.get(a.id),
    }));
    recentAchievements = unlocked.slice(0, 4).map((u) => ({
      id: u.id,
      userId: u.userId,
      achievementId: u.achievementId,
      unlockedAt: u.unlockedAt.toISOString(),
      achievement: u.achievement,
    }));

    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const found = daily.find(
        (x) => x.date.toISOString().slice(0, 10) === d
      );
      days.push({
        date: d,
        xpEarned: found?.xpEarned ?? 0,
        lessonsCompleted: found?.lessonsCompleted ?? 0,
      });
    }
  }

  return {
    user: getPublicUser(fresh),
    completion,
    history,
    favorites,
    achievements: allAchievements,
    recentAchievements,
    dailyStats: days,
    totalLessons: listPublishedLessons().length,
  };
}
