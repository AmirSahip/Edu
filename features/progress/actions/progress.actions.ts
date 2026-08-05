"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/auth/services/session";
import { updateProgress } from "@/features/lessons/services/lesson.service";
import { toggleFavorite } from "@/features/progress/services/favorites.service";
import { rateLesson } from "@/features/comments/services/comments.service";
import {
  addComment,
  toggleCommentLike,
} from "@/features/comments/services/comments.service";
import { submitQuiz } from "@/features/quiz/services/quiz.service";
import {
  removeWordForUser,
  saveWordForUser,
} from "@/features/vocabulary/services/vocabulary.service";

export async function startOrContinueLessonAction(lessonId: string) {
  const user = await requireUser();
  const result = await updateProgress(user.id, lessonId, "IN_PROGRESS", 50);
  revalidatePath("/dashboard");
  revalidatePath("/lessons");
  return result;
}

export async function completeLessonAction(lessonId: string) {
  const user = await requireUser();
  const result = await updateProgress(user.id, lessonId, "COMPLETED", 100);
  revalidatePath("/dashboard");
  revalidatePath(`/lessons`);
  revalidatePath("/favorites");
  return result;
}

export async function toggleFavoriteAction(lessonId: string) {
  const user = await requireUser();
  const added = await toggleFavorite(user.id, lessonId);
  revalidatePath("/favorites");
  revalidatePath(`/lessons`);
  return { added };
}

export async function rateLessonAction(lessonId: string, rating: number) {
  const user = await requireUser();
  rateLesson(user.id, lessonId, rating);
  revalidatePath(`/lessons`);
  return { ok: true };
}

export async function addCommentAction(
  lessonId: string,
  content: string,
  parentId?: string
) {
  const user = await requireUser();
  addComment(user.id, lessonId, content, parentId);
  revalidatePath(`/lessons`);
  return { ok: true };
}

export async function toggleLikeAction(commentId: string) {
  const user = await requireUser();
  const liked = toggleCommentLike(user.id, commentId);
  revalidatePath(`/lessons`);
  return { liked };
}

export async function submitQuizAction(lessonId: string, answers: number[]) {
  const user = await requireUser();
  const result = await submitQuiz(user.id, lessonId, answers);
  revalidatePath("/dashboard");
  revalidatePath("/my-vocabulary");
  return result;
}

export async function saveWordAction(wordId: string) {
  const user = await requireUser();
  await saveWordForUser(user.id, wordId);
  revalidatePath("/my-vocabulary");
  revalidatePath("/dictionary");
  return { ok: true };
}

export async function removeWordAction(wordId: string) {
  const user = await requireUser();
  removeWordForUser(user.id, wordId);
  revalidatePath("/my-vocabulary");
  return { ok: true };
}
