"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/services/session";
import {
  adminSetUserSubscription,
  adminUpsertArticle,
  adminUpsertCategory,
  adminUpsertLesson,
} from "@/features/admin/services/admin.service";
import { invalidateCatalogCache } from "@/lib/db/catalog-sync";

function revalidateContent() {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/articles");
  revalidatePath("/lessons");
  revalidatePath("/grammar");
  revalidatePath("/dashboard");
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
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ошибка формы" };
  }
  try {
    await adminUpsertLesson(parsed.data);
    invalidateCatalogCache();
    revalidateContent();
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
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ошибка формы" };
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
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Ошибка формы" };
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
