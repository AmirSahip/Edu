import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import {
  ensureUserFromSession,
  getPublicUser,
} from "@/features/auth/services/user.service";
import {
  listPublishedLessons,
  getLessonById,
} from "@/features/lessons/services/lesson.service";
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
  const total = listPublishedLessons().length;

  if (useMemoryDb()) {
    const store = getStore();
    const completed = store.progress.filter(
      (p) => p.userId === userId && p.status === "COMPLETED"
    ).length;
    const history = store.history
      .filter((h) => h.userId === userId)
      .sort((a, b) => +new Date(b.openedAt) - +new Date(a.openedAt))
      .slice(0, 6)
      .map((h) => {
        const lesson = getLessonById(h.lessonId);
        return lesson ? { ...h, lesson } : null;
      })
      .filter(Boolean);
    const favorites = store.favorites
      .filter((f) => f.userId === userId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .map((f) => {
        const lesson = getLessonById(f.lessonId);
        return lesson ? { ...f, lesson } : null;
      })
      .filter(Boolean);

    const unlockedRows = store.userAchievements
      .filter((ua) => ua.userId === userId)
      .map((ua) => {
        const ach = store.achievements.find((a) => a.id === ua.achievementId);
        return ach ? { ...ua, achievement: ach } : null;
      })
      .filter(Boolean)
      .sort((a, b) => +new Date(b!.unlockedAt) - +new Date(a!.unlockedAt));

    const allAchievements = store.achievements.map((a) => ({
      ...a,
      unlocked: unlockedRows.some((ua) => ua!.achievementId === a.id),
      unlockedAt: unlockedRows.find((ua) => ua!.achievementId === a.id)
        ?.unlockedAt,
    }));

    const days: { date: string; xpEarned: number; lessonsCompleted: number }[] =
      [];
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

    return {
      user: getPublicUser(user),
      completion: {
        total,
        completed,
        percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      },
      history,
      favorites,
      achievements: allAchievements,
      recentAchievements: unlockedRows.slice(0, 4),
      dailyStats: days,
      totalLessons: total,
    };
  }

  // 4 parallel queries — achievement defs from memory catalog
  const [completedCount, historyRows, favRows, unlocked, daily] =
    await Promise.all([
      prisma.userProgress.count({
        where: { userId, status: "COMPLETED" },
      }),
      prisma.lessonHistory.findMany({
        where: { userId },
        orderBy: { openedAt: "desc" },
        take: 6,
      }),
      prisma.favorite.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.userAchievement.findMany({
        where: { userId },
        orderBy: { unlockedAt: "desc" },
      }),
      prisma.dailyStat.findMany({
        where: {
          userId,
          date: {
            gte: new Date(
              new Date(Date.now() - 13 * 86400000).toISOString().slice(0, 10) +
                "T00:00:00.000Z"
            ),
          },
        },
        orderBy: { date: "asc" },
      }),
    ]);

  const defs = getStore().achievements;
  const unlockMap = new Map(
    unlocked.map((u) => [u.achievementId, u.unlockedAt.toISOString()])
  );
  const allAchievements = defs.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.description,
    icon: a.icon,
    threshold: a.threshold,
    unlocked: unlockMap.has(a.id),
    unlockedAt: unlockMap.get(a.id),
  }));

  const recentAchievements = unlocked.slice(0, 4).map((u) => {
    const achievement = defs.find((a) => a.id === u.achievementId);
    return {
      id: u.id,
      userId: u.userId,
      achievementId: u.achievementId,
      unlockedAt: u.unlockedAt.toISOString(),
      achievement,
    };
  });

  const days: { date: string; xpEarned: number; lessonsCompleted: number }[] =
    [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const found = daily.find((x) => x.date.toISOString().slice(0, 10) === d);
    days.push({
      date: d,
      xpEarned: found?.xpEarned ?? 0,
      lessonsCompleted: found?.lessonsCompleted ?? 0,
    });
  }

  const history = historyRows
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

  const favorites = favRows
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

  return {
    user: getPublicUser(user),
    completion: {
      total,
      completed: completedCount,
      percent:
        total === 0 ? 0 : Math.round((completedCount / total) * 100),
    },
    history,
    favorites,
    achievements: allAchievements,
    recentAchievements,
    dailyStats: days,
    totalLessons: total,
  };
}
