"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/auth/services/session";
import {
  ensureUserFromSession,
  evaluateAchievements,
} from "@/features/auth/services/user.service";
import { updateProgress } from "@/features/lessons/services/lesson.service";
import { toggleFavorite } from "@/features/progress/services/favorites.service";
import {
  addComment,
  rateLesson,
  toggleCommentLike,
} from "@/features/comments/services/comments.service";
import { submitQuiz } from "@/features/quiz/services/quiz.service";
import {
  removeWordForUser,
  saveWordForUser,
} from "@/features/vocabulary/services/vocabulary.service";

/** Resolve JWT → Postgres user id (may differ if session email remapped). */
async function asDbUser() {
  const sessionUser = await requireUser();
  const dbUser = await ensureUserFromSession({
    id: sessionUser.id,
    email: sessionUser.email,
    name: sessionUser.name,
    image: sessionUser.image,
    role: sessionUser.role,
    subscription: sessionUser.subscription,
  });
  return { ...sessionUser, id: dbUser.id };
}

export async function startOrContinueLessonAction(lessonId: string) {
  const user = await asDbUser();
  const result = await updateProgress(user.id, lessonId, "IN_PROGRESS", 50);
  revalidatePath("/dashboard");
  return result;
}

export async function completeLessonAction(lessonId: string) {
  const user = await asDbUser();
  const result = await updateProgress(user.id, lessonId, "COMPLETED", 100);

  if (
    "shouldEvaluateAchievements" in result &&
    result.shouldEvaluateAchievements
  ) {
    after(() => {
      void evaluateAchievements(user.id);
    });
  }

  revalidatePath("/dashboard");
  return result;
}

export async function toggleFavoriteAction(lessonId: string) {
  const user = await asDbUser();
  const added = await toggleFavorite(user.id, lessonId);
  revalidatePath("/favorites");
  return { added };
}

export async function rateLessonAction(lessonId: string, rating: number) {
  try {
    const user = await asDbUser();
    await rateLesson(user.id, lessonId, rating);
    return { ok: true as const };
  } catch (e) {
    return {
      ok: false as const,
      error: e instanceof Error ? e.message : "Не удалось сохранить оценку",
    };
  }
}

export async function addCommentAction(
  lessonId: string,
  content: string,
  parentId?: string
) {
  try {
    const user = await asDbUser();
    await addComment(user.id, lessonId, content, parentId);
    return { ok: true as const };
  } catch (e) {
    return {
      ok: false as const,
      error: e instanceof Error ? e.message : "Не удалось отправить комментарий",
    };
  }
}

export async function toggleLikeAction(commentId: string) {
  const user = await asDbUser();
  const liked = await toggleCommentLike(user.id, commentId);
  return { liked };
}

export async function submitQuizAction(lessonId: string, answers: number[]) {
  const user = await asDbUser();
  const result = await submitQuiz(user.id, lessonId, answers);
  after(() => {
    void evaluateAchievements(user.id);
  });
  revalidatePath("/dashboard");
  return result;
}

export async function saveWordAction(wordId: string) {
  const user = await asDbUser();
  await saveWordForUser(user.id, wordId);
  after(() => {
    void evaluateAchievements(user.id);
  });
  revalidatePath("/my-vocabulary");
  return { ok: true };
}

export async function removeWordAction(wordId: string) {
  const user = await asDbUser();
  removeWordForUser(user.id, wordId);
  revalidatePath("/my-vocabulary");
  return { ok: true };
}
