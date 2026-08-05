"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CheckCircle2, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  completeLessonAction,
  startOrContinueLessonAction,
  toggleFavoriteAction,
} from "@/features/progress/actions/progress.actions";

export function LessonActions({
  lessonId,
  isFavorite,
  status,
  isLocked,
}: {
  lessonId: string;
  isFavorite: boolean;
  status: string;
  isLocked: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [fav, setFav] = useState(isFavorite);
  const [result, setResult] = useState<{
    xp?: number;
    sectionComplete?: boolean;
  } | null>(null);

  if (isLocked) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        Урок доступен в Premium.{" "}
        <a href="/pricing" className="font-semibold underline">
          Оформить подписку
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          onClick={() =>
            start(async () => {
              await startOrContinueLessonAction(lessonId);
              router.refresh();
            })
          }
        >
          <Play className="h-4 w-4" />
          {status === "COMPLETED" ? "Повторить" : status === "NOT_STARTED" || !status ? "Начать" : "Продолжить"}
        </Button>
        <Button
          variant="secondary"
          disabled={pending || status === "COMPLETED"}
          onClick={() =>
            start(async () => {
              const res = await completeLessonAction(lessonId);
              setResult({
                xp: res.awardedXp,
                sectionComplete: res.sectionComplete,
              });
              router.refresh();
            })
          }
        >
          <CheckCircle2 className="h-4 w-4" />
          {pending ? "Сохраняем…" : "Завершить"}
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await toggleFavoriteAction(lessonId);
              setFav(res.added);
            })
          }
        >
          <Star className={fav ? "h-4 w-4 fill-amber-400 text-amber-500" : "h-4 w-4"} />
          {fav ? "В избранном" : "В избранное"}
        </Button>
      </div>
      {result?.xp ? (
        <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800 dark:bg-teal-950 dark:text-teal-200">
          +{result.xp} XP за урок!
        </p>
      ) : null}
      {result?.sectionComplete ? (
        <div className="animate-fade-up rounded-2xl border border-teal-300 bg-gradient-to-br from-teal-500 to-cyan-500 p-6 text-center text-white shadow-lg">
          <p className="text-3xl">🎉</p>
          <p className="mt-2 text-lg font-bold">Раздел пройден!</p>
          <p className="mt-1 text-sm text-teal-50">
            Вы завершили все уроки в этом разделе.
          </p>
        </div>
      ) : null}
    </div>
  );
}
