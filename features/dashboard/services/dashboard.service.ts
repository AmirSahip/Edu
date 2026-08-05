import { getStore } from "@/lib/db/store";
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

export async function getDashboardData(sessionUser: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
  role?: string;
  subscription?: string;
}) {
  const user = await ensureUserFromSession(sessionUser);

  const store = getStore();
  const userId = user.id;
  const completion = getCourseCompletion(userId);
  const history = getRecentHistory(userId, 6);
  const favorites = listFavorites(userId);
  const achievements = store.userAchievements
    .filter((ua) => ua.userId === userId)
    .map((ua) => {
      const ach = store.achievements.find((a) => a.id === ua.achievementId);
      return ach ? { ...ua, achievement: ach } : null;
    })
    .filter(Boolean)
    .sort((a, b) => +new Date(b!.unlockedAt) - +new Date(a!.unlockedAt));

  const allAchievements = store.achievements.map((a) => ({
    ...a,
    unlocked: achievements.some((ua) => ua!.achievementId === a.id),
    unlockedAt: achievements.find((ua) => ua!.achievementId === a.id)?.unlockedAt,
  }));

  const daily = store.dailyStats
    .filter((d) => d.userId === userId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  const days: { date: string; xpEarned: number; lessonsCompleted: number }[] =
    [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const found = daily.find((x) => x.date === d);
    days.push({
      date: d,
      xpEarned: found?.xpEarned ?? 0,
      lessonsCompleted: found?.lessonsCompleted ?? 0,
    });
  }

  return {
    user: getPublicUser(user),
    completion,
    history,
    favorites,
    achievements: allAchievements,
    recentAchievements: achievements.slice(0, 4),
    dailyStats: days,
    totalLessons: listPublishedLessons().length,
  };
}
