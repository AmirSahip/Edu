import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { createSeedStore } from "@/lib/db/seed";

const globalSeed = globalThis as unknown as {
  __catalogSeeded?: boolean;
  __catalogSeedPromise?: Promise<{ seeded: boolean }>;
};

/**
 * Upserts catalog into Postgres once. Idempotent.
 * Avoid interactive $transaction (breaks on Supabase pooler).
 *
 * Production: catalog is seeded once via `npm run db:seed`.
 * Request path should almost never hit seed work.
 */
export async function seedDatabaseIfNeeded() {
  if (globalSeed.__catalogSeeded) return { seeded: false };

  // Trust deploy seed: skip COUNT (full round-trip) unless explicitly enabled
  if (
    process.env.SKIP_RUNTIME_SEED === "true" ||
    (process.env.NODE_ENV === "production" &&
      process.env.RUNTIME_SEED !== "true")
  ) {
    globalSeed.__catalogSeeded = true;
    return { seeded: false };
  }

  const lessonCount = await prisma.lesson.count();
  if (lessonCount > 0) {
    globalSeed.__catalogSeeded = true;
    return { seeded: false };
  }

  const seed = createSeedStore();
  const passwordHash = bcrypt.hashSync("password123", 10);

  for (const c of seed.categories) {
    await prisma.category.upsert({
      where: { id: c.id },
      create: {
        id: c.id,
        slug: c.slug,
        title: c.title,
        titleEn: c.titleEn,
        description: c.description,
        icon: c.icon,
        color: c.color,
        sortOrder: c.sortOrder,
        published: c.published,
      },
      update: {
        title: c.title,
        description: c.description,
        published: c.published,
      },
    });
  }

  for (const l of seed.lessons) {
    await prisma.lesson.upsert({
      where: { id: l.id },
      create: {
        id: l.id,
        slug: l.slug,
        title: l.title,
        description: l.description,
        content: l.content,
        level: l.level,
        readingTime: l.readingTime,
        xpReward: l.xpReward,
        isPremium: l.isPremium,
        isPopular: l.isPopular,
        published: l.published,
        sortOrder: l.sortOrder,
        categoryId: l.categoryId,
        publishedAt: new Date(l.publishedAt),
      },
      update: {
        title: l.title,
        description: l.description,
        content: l.content,
        isPremium: l.isPremium,
        isPopular: l.isPopular,
        published: l.published,
      },
    });
  }

  for (const q of seed.quizzes) {
    await prisma.quiz.upsert({
      where: { lessonId: q.lessonId },
      create: {
        id: q.id,
        lessonId: q.lessonId,
        xpReward: q.xpReward,
        questions: q.questions as unknown as Prisma.InputJsonValue,
      },
      update: {
        xpReward: q.xpReward,
        questions: q.questions as unknown as Prisma.InputJsonValue,
      },
    });
  }

  for (const a of seed.articles) {
    await prisma.article.upsert({
      where: { id: a.id },
      create: {
        id: a.id,
        slug: a.slug,
        title: a.title,
        description: a.description,
        content: a.content,
        category: a.category,
        author: a.author,
        level: a.level ?? undefined,
        readingTime: a.readingTime,
        published: a.published,
        publishedAt: new Date(a.publishedAt),
      },
      update: {
        title: a.title,
        description: a.description,
        content: a.content,
        published: a.published,
      },
    });
  }

  for (const w of seed.words) {
    await prisma.word.upsert({
      where: { id: w.id },
      create: {
        id: w.id,
        word: w.word,
        translation: w.translation,
        transcription: w.transcription,
        partOfSpeech: w.partOfSpeech,
        examples: w.examples,
        synonyms: w.synonyms,
      },
      update: {
        translation: w.translation,
        transcription: w.transcription,
        examples: w.examples,
        synonyms: w.synonyms,
      },
    });
  }

  for (const ach of seed.achievements) {
    await prisma.achievement.upsert({
      where: { id: ach.id },
      create: {
        id: ach.id,
        slug: ach.slug,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        threshold: ach.threshold,
      },
      update: {
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
      },
    });
  }

  for (const u of seed.users) {
    await prisma.user.upsert({
      where: { email: u.email },
      create: {
        id: u.id,
        email: u.email,
        name: u.name,
        passwordHash,
        role: u.role,
        subscription: u.subscription,
        xp: 0,
        level: 1,
        streak: 0,
      },
      update: {},
    });
  }

  globalSeed.__catalogSeeded = true;
  return { seeded: true };
}

/** Deduped per-instance; no-op after first success */
export function ensureSeeded() {
  if (globalSeed.__catalogSeeded) {
    return Promise.resolve({ seeded: false });
  }
  if (!globalSeed.__catalogSeedPromise) {
    globalSeed.__catalogSeedPromise = seedDatabaseIfNeeded().catch((err) => {
      globalSeed.__catalogSeedPromise = undefined;
      throw err;
    });
  }
  return globalSeed.__catalogSeedPromise;
}
