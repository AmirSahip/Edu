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

export async function adminSaveLessonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const schema = z.object({
    id: z.string().optional(),
    title: z.string().min(2),
    slug: z.string().min(2),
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
  if (!parsed.success) return;
  adminUpsertLesson(parsed.data);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function adminSaveArticleAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const schema = z.object({
    id: z.string().optional(),
    title: z.string().min(2),
    slug: z.string().min(2),
    description: z.string().min(2),
    content: z.string().min(2),
    category: z.string().min(2),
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
    readingTime: formData.get("readingTime"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return;
  adminUpsertArticle(parsed.data);
  revalidatePath("/admin");
  revalidatePath("/articles");
}

export async function adminSaveCategoryAction(formData: FormData): Promise<void> {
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
  if (!parsed.success) return;
  adminUpsertCategory(parsed.data);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function adminSetSubscriptionAction(
  userId: string,
  subscription: "FREE" | "PREMIUM"
): Promise<void> {
  await requireAdmin();
  adminSetUserSubscription(userId, subscription);
  revalidatePath("/admin");
}
