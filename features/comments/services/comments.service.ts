import { getStore, uid } from "@/lib/db/store";
import { findUserById } from "@/features/auth/services/user.service";

export function listComments(lessonId: string, currentUserId?: string) {
  const store = getStore();
  const comments = store.comments
    .filter((c) => c.lessonId === lessonId)
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));

  return comments.map((c) => {
    const user = store.users.find((u) => u.id === c.userId);
    const likes = store.commentLikes.filter((l) => l.commentId === c.id);
    return {
      ...c,
      authorName: user?.name ?? "Пользователь",
      authorImage: user?.image ?? null,
      likesCount: likes.length,
      likedByMe: currentUserId
        ? likes.some((l) => l.userId === currentUserId)
        : false,
    };
  });
}

export function addComment(
  userId: string,
  lessonId: string,
  content: string,
  parentId?: string | null
) {
  const text = content.trim();
  if (text.length < 2) throw new Error("Комментарий слишком короткий");
  if (!(awaitableUser(userId))) throw new Error("Пользователь не найден");

  const comment = {
    id: uid("cmt"),
    userId,
    lessonId,
    parentId: parentId ?? null,
    content: text,
    createdAt: new Date().toISOString(),
  };
  getStore().comments.push(comment);
  return comment;
}

function awaitableUser(userId: string) {
  return getStore().users.some((u) => u.id === userId);
}

export function toggleCommentLike(userId: string, commentId: string) {
  const store = getStore();
  const existing = store.commentLikes.find(
    (l) => l.userId === userId && l.commentId === commentId
  );
  if (existing) {
    store.commentLikes = store.commentLikes.filter((l) => l.id !== existing.id);
    return false;
  }
  store.commentLikes.push({
    id: uid("like"),
    userId,
    commentId,
  });
  return true;
}

export function rateLesson(userId: string, lessonId: string, rating: number) {
  if (rating < 1 || rating > 5) throw new Error("Оценка от 1 до 5");
  const store = getStore();
  const existing = store.ratings.find(
    (r) => r.userId === userId && r.lessonId === lessonId
  );
  if (existing) {
    existing.rating = rating;
    return existing;
  }
  const row = {
    id: uid("rate"),
    userId,
    lessonId,
    rating,
    createdAt: new Date().toISOString(),
  };
  store.ratings.push(row);
  return row;
}

export function getLessonRatingStats(lessonId: string, userId?: string) {
  const rows = getStore().ratings.filter((r) => r.lessonId === lessonId);
  const avg =
    rows.length === 0
      ? 0
      : rows.reduce((s, r) => s + r.rating, 0) / rows.length;
  return {
    average: Math.round(avg * 10) / 10,
    count: rows.length,
    myRating: userId
      ? rows.find((r) => r.userId === userId)?.rating ?? null
      : null,
  };
}

// silence unused import if tree shakes - keep for future
void findUserById;
