"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/services/session";
import {
  adminDeleteUser,
  adminSetUserSubscription,
  adminUpsertArticle,
  adminUpsertCategory,
  adminUpsertLesson,
  adminUpsertQuiz,
} from "@/features/admin/services/admin.service";
import { invalidateCatalogCache } from "@/lib/db/catalog-sync";
import type { QuizQuestion } from "@/lib/db/types";

function revalidateContent() {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/articles");
  revalidatePath("/lessons");
  revalidatePath("/grammar");
  revalidatePath("/dashboard");
}

function parseQuizFromForm(formData: FormData): {
  withQuiz: boolean;
  xpReward: number;
  questions: QuizQuestion[];
} {
  const withQuiz = formData.get("withQuiz") === "on";
  if (!withQuiz) {
    return { withQuiz: false, xpReward: 40, questions: [] };
  }

  const xpReward = Number(formData.get("quizXp") || 40);
  const count = Math.min(5, Math.max(1, Number(formData.get("quizCount") || 3)));
  const questions: QuizQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const prompt = String(formData.get(`q${i}_prompt`) ?? "").trim();
    const options = [0, 1, 2, 3].map((oi) =>
      String(formData.get(`q${i}_opt${oi}`) ?? "").trim()
    );
    // skip completely empty question slots
    if (!prompt && options.every((o) => !o)) continue;

    const correctIndex = Number(formData.get(`q${i}_correct`) ?? 0);
    questions.push({
      id: `q${i + 1}_new`,
      prompt,
      options,
      correctIndex: Number.isFinite(correctIndex) ? correctIndex : 0,
      relatedWord:
        String(formData.get(`q${i}_word`) ?? "").trim() || undefined,
    });
  }

  return { withQuiz: true, xpReward, questions };
}

export async function adminSaveLessonAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const schema = z.object({
    id: z.string().optional(),
    title: z.string().min(2, "Название слишком короткое"),
    slug: z.string().min(2, "Укажите slug"),
    description: z.string().min(2),
    content: z.string().min(2),
    categoryId: z.string().min(1),
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
    readingTime: z.coerce.number().min(1),
    xpReward: z.coerce.number().min(1),
    isPremium: z.boolean(),
    isPopular: z.boolean(),
    published: z.boolean(),
  });
  const parsed = schema.safeParse({
    id: (formData.get("id") as string) || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    categoryId: formData.get("categoryId"),
    level: formData.get("level"),
    readingTime: formData.get("readingTime"),
    xpReward: formData.get("xpReward"),
    isPremium: formData.get("isPremium") === "on",
    isPopular: formData.get("isPopular") === "on",
    published: formData.get("published") === "on",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ошибка формы",
    };
  }

  const quiz = parseQuizFromForm(formData);
  if (quiz.withQuiz && quiz.questions.length < 1) {
    return { ok: false, error: "Добавьте хотя бы один вопрос квиза" };
  }

  try {
    const lesson = await adminUpsertLesson(parsed.data);
    if (quiz.withQuiz) {
      await adminUpsertQuiz({
        lessonId: lesson.id,
        xpReward: quiz.xpReward,
        questions: quiz.questions,
      });
    }
    invalidateCatalogCache();
    revalidateContent();
    revalidatePath(`/lessons/${lesson.slug}`);
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Не удалось сохранить урок",
    };
  }
}

export async function adminSaveArticleAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const schema = z.object({
    id: z.string().optional(),
    title: z.string().min(2),
    slug: z.string().min(2),
    description: z.string().min(2),
    content: z.string().min(2),
    category: z.string().min(2),
    author: z.string().min(2),
    level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional(),
    readingTime: z.coerce.number().min(1),
    published: z.boolean(),
  });
  const parsed = schema.safeParse({
    id: (formData.get("id") as string) || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    category: formData.get("category"),
    author: formData.get("author") || "Имя Фамилия",
    level: (formData.get("level") as string) || "A2",
    readingTime: formData.get("readingTime"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ошибка формы",
    };
  }
  try {
    await adminUpsertArticle(parsed.data);
    invalidateCatalogCache();
    revalidateContent();
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Не удалось сохранить статью",
    };
  }
}

export async function adminSaveCategoryAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const schema = z.object({
    id: z.string().optional(),
    title: z.string().min(2),
    titleEn: z.string().min(2),
    slug: z.string().min(2),
    description: z.string().min(2),
    icon: z.string().min(2),
  });
  const parsed = schema.safeParse({
    id: (formData.get("id") as string) || undefined,
    title: formData.get("title"),
    titleEn: formData.get("titleEn"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    icon: formData.get("icon"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ошибка формы",
    };
  }
  try {
    await adminUpsertCategory(parsed.data);
    invalidateCatalogCache();
    revalidateContent();
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Не удалось сохранить категорию",
    };
  }
}

export async function adminSetSubscriptionAction(
  userId: string,
  subscription: "FREE" | "PREMIUM"
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    await adminSetUserSubscription(userId, subscription);
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Не удалось изменить подписку",
    };
  }
}

export async function adminDeleteUserAction(
  userId: string,
  confirmText: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const admin = await requireAdmin();
    await adminDeleteUser(userId, confirmText, admin.id);
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Не удалось удалить",
    };
  }
}
