export type Role = "USER" | "ADMIN";
export type SubscriptionTier = "FREE" | "PREMIUM";
export type ProgressStatus = "NOT_STARTED" | "STARTED" | "IN_PROGRESS" | "COMPLETED";
export type ContentLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export const XP = {
  LESSON: 20,
  QUIZ: 40,
  HARD_QUIZ: 100,
} as const;

export const LEVEL_XP_STEP = 100;

export function xpForLevel(level: number): number {
  return level * LEVEL_XP_STEP;
}

export function levelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / LEVEL_XP_STEP) + 1);
}

export function xpProgressInLevel(xp: number) {
  const level = levelFromXp(xp);
  const currentLevelBase = (level - 1) * LEVEL_XP_STEP;
  const nextLevelAt = level * LEVEL_XP_STEP;
  const into = xp - currentLevelBase;
  const needed = nextLevelAt - currentLevelBase;
  return {
    level,
    into,
    needed,
    percent: Math.min(100, Math.round((into / needed) * 100)),
    nextLevelAt,
  };
}

export interface DbUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  image: string | null;
  role: Role;
  subscription: SubscriptionTier;
  subscriptionExpiresAt: string | null;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DbCategory {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  published: boolean;
}

export interface DbLesson {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  level: ContentLevel;
  readingTime: number;
  xpReward: number;
  isPremium: boolean;
  isPopular: boolean;
  published: boolean;
  sortOrder: number;
  categoryId: string;
  publishedAt: string;
}

export interface DbArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  author: string;
  level: ContentLevel | null;
  readingTime: number;
  published: boolean;
  publishedAt: string;
}

export interface DbWord {
  id: string;
  word: string;
  translation: string;
  transcription: string;
  partOfSpeech: string;
  examples: string[];
  synonyms: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  relatedWord?: string;
}

export interface DbQuiz {
  id: string;
  lessonId: string;
  xpReward: number;
  questions: QuizQuestion[];
}

export interface DbProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: ProgressStatus;
  percent: number;
  startedAt: string;
  lastAccessAt: string;
  completedAt: string | null;
}

export interface DbFavorite {
  id: string;
  userId: string;
  lessonId: string;
  createdAt: string;
}

export interface DbHistory {
  id: string;
  userId: string;
  lessonId: string;
  openedAt: string;
}

export interface DbComment {
  id: string;
  userId: string;
  lessonId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
}

export interface DbCommentLike {
  id: string;
  userId: string;
  commentId: string;
}

export interface DbRating {
  id: string;
  userId: string;
  lessonId: string;
  rating: number;
  createdAt: string;
}

export interface DbUserWord {
  id: string;
  userId: string;
  wordId: string;
  needsReview: boolean;
  createdAt: string;
}

export interface DbAchievement {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  threshold: number;
}

export interface DbUserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  unlockedAt: string;
}

export interface DbDailyStat {
  id: string;
  userId: string;
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
}

export interface MemoryStore {
  users: DbUser[];
  categories: DbCategory[];
  lessons: DbLesson[];
  articles: DbArticle[];
  words: DbWord[];
  quizzes: DbQuiz[];
  progress: DbProgress[];
  favorites: DbFavorite[];
  history: DbHistory[];
  comments: DbComment[];
  commentLikes: DbCommentLike[];
  ratings: DbRating[];
  userWords: DbUserWord[];
  achievements: DbAchievement[];
  userAchievements: DbUserAchievement[];
  dailyStats: DbDailyStat[];
}
