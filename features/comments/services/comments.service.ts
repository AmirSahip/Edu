import { prisma } from "@/lib/db/prisma";
import { useMemoryDb } from "@/lib/db/config";
import { getStore, uid } from "@/lib/db/store";

export async function listComments(lessonId: string, currentUserId?: string) {
  if (useMemoryDb()) {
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

  const comments = await prisma.comment.findMany({
    where: { lessonId },
    orderBy: { createdAt: "asc" },
    take: 50,
    include: {
      user: { select: { name: true, image: true } },
      likes: { select: { userId: true } },
    },
  });

  return comments.map((c) => ({
    id: c.id,
    userId: c.userId,
    lessonId: c.lessonId,
    parentId: c.parentId,
    content: c.content,
    createdAt: c.createdAt.toISOString(),
    authorName: c.user.name,
    authorImage: c.user.image,
    likesCount: c.likes.length,
    likedByMe: currentUserId
      ? c.likes.some((l) => l.userId === currentUserId)
      : false,
  }));
}

export async function addComment(
  userId: string,
  lessonId: string,
  content: string,
  parentId?: string | null
) {
  const text = content.trim();
  if (text.length < 2) throw new Error("Комментарий слишком короткий");

  if (useMemoryDb()) {
    if (!getStore().users.some((u) => u.id === userId)) {
      throw new Error("Пользователь не найден");
    }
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

  const comment = await prisma.comment.create({
    data: {
      userId,
      lessonId,
      parentId: parentId ?? null,
      content: text,
    },
  });
  return {
    id: comment.id,
    userId: comment.userId,
    lessonId: comment.lessonId,
    parentId: comment.parentId,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
  };
}

export async function toggleCommentLike(userId: string, commentId: string) {
  if (useMemoryDb()) {
    const store = getStore();
    const existing = store.commentLikes.find(
      (l) => l.userId === userId && l.commentId === commentId
    );
    if (existing) {
      store.commentLikes = store.commentLikes.filter((l) => l.id !== existing.id);
      return false;
    }
    store.commentLikes.push({ id: uid("like"), userId, commentId });
    return true;
  }

  const existing = await prisma.commentLike.findUnique({
    where: { userId_commentId: { userId, commentId } },
  });
  if (existing) {
    await prisma.commentLike.delete({ where: { id: existing.id } });
    return false;
  }
  await prisma.commentLike.create({ data: { userId, commentId } });
  return true;
}

export async function rateLesson(
  userId: string,
  lessonId: string,
  rating: number
) {
  if (rating < 1 || rating > 5) throw new Error("Оценка от 1 до 5");

  if (useMemoryDb()) {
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

  const row = await prisma.lessonRating.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, rating },
    update: { rating },
  });
  return {
    id: row.id,
    userId: row.userId,
    lessonId: row.lessonId,
    rating: row.rating,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getLessonRatingStats(
  lessonId: string,
  userId?: string
) {
  if (useMemoryDb()) {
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

  const [agg, mine] = await Promise.all([
    prisma.lessonRating.aggregate({
      where: { lessonId },
      _avg: { rating: true },
      _count: true,
    }),
    userId
      ? prisma.lessonRating.findUnique({
          where: { userId_lessonId: { userId, lessonId } },
          select: { rating: true },
        })
      : Promise.resolve(null),
  ]);

  return {
    average: Math.round((agg._avg.rating ?? 0) * 10) / 10,
    count: agg._count,
    myRating: mine?.rating ?? null,
  };
}
