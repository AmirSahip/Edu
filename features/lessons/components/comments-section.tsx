"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  addCommentAction,
  toggleLikeAction,
} from "@/features/progress/actions/progress.actions";

type CommentView = {
  id: string;
  content: string;
  parentId: string | null;
  authorName: string;
  likesCount: number;
  likedByMe: boolean;
  createdAt: string;
};

export function CommentsSection({
  lessonId,
  comments,
  canComment,
}: {
  lessonId: string;
  comments: CommentView[];
  canComment: boolean;
}) {
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const roots = comments.filter((c) => !c.parentId);
  const replies = (parentId: string) =>
    comments.filter((c) => c.parentId === parentId);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    start(async () => {
      const res = await addCommentAction(lessonId, text, replyTo ?? undefined);
      if (res && "ok" in res && !res.ok) return;
      setText("");
      setReplyTo(null);
      router.refresh();
    });
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <MessageSquare className="h-5 w-5 text-teal-600" />
        Комментарии
      </h2>

      {canComment ? (
        <form onSubmit={onSubmit} className="mb-6 space-y-2">
          {replyTo ? (
            <p className="text-xs text-slate-500">
              Ответ на комментарий ·{" "}
              <button
                type="button"
                className="underline"
                onClick={() => setReplyTo(null)}
              >
                отменить
              </button>
            </p>
          ) : null}
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Напишите комментарий..."
          />
          <Button type="submit" disabled={pending} size="sm">
            Отправить
          </Button>
        </form>
      ) : (
        <p className="mb-4 text-sm text-slate-500">
          <a href="/login" className="font-medium text-teal-700 underline">
            Войдите
          </a>
          , чтобы комментировать.
        </p>
      )}

      <div className="space-y-4">
        {roots.map((c) => (
          <div key={c.id} className="space-y-2">
            <CommentItem
              comment={c}
              canLike={canComment}
              onReply={() => setReplyTo(c.id)}
              onLike={() =>
                start(async () => {
                  await toggleLikeAction(c.id);
                  router.refresh();
                })
              }
            />
            <div className="ml-6 space-y-2 border-l border-slate-200 pl-4 dark:border-slate-700">
              {replies(c.id).map((r) => (
                <CommentItem
                  key={r.id}
                  comment={r}
                  canLike={canComment}
                  onReply={() => setReplyTo(r.id)}
                  onLike={() =>
                    start(async () => {
                      await toggleLikeAction(r.id);
                      router.refresh();
                    })
                  }
                />
              ))}
            </div>
          </div>
        ))}
        {roots.length === 0 ? (
          <p className="text-sm text-slate-500">Пока нет комментариев.</p>
        ) : null}
      </div>
    </section>
  );
}

function CommentItem({
  comment,
  canLike,
  onReply,
  onLike,
}: {
  comment: CommentView;
  canLike: boolean;
  onReply: () => void;
  onLike: () => void;
}) {
  return (
    <article className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {comment.authorName}
        </p>
        <time className="text-[11px] text-slate-400">
          {new Date(comment.createdAt).toLocaleString("ru-RU")}
        </time>
      </div>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        {comment.content}
      </p>
      <div className="mt-2 flex gap-3">
        <button
          type="button"
          disabled={!canLike}
          onClick={onLike}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-500 disabled:opacity-50"
        >
          <Heart
            className={
              comment.likedByMe ? "h-3.5 w-3.5 fill-rose-500 text-rose-500" : "h-3.5 w-3.5"
            }
          />
          {comment.likesCount}
        </button>
        {canLike ? (
          <button
            type="button"
            onClick={onReply}
            className="text-xs text-slate-500 hover:text-teal-600"
          >
            Ответить
          </button>
        ) : null}
      </div>
    </article>
  );
}
