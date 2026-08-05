"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { rateLessonAction } from "@/features/progress/actions/progress.actions";
import { cn } from "@/lib/utils";

export function LessonRating({
  lessonId,
  average,
  count,
  myRating,
  canRate,
}: {
  lessonId: string;
  average: number;
  count: number;
  myRating: number | null;
  canRate: boolean;
}) {
  const [hover, setHover] = useState(0);
  const [value, setValue] = useState(myRating ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        Насколько полезен урок?
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Средняя оценка: {average || "—"} ({count})
        {pending ? " · сохраняем…" : null}
      </p>
      <div className="mt-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={!canRate || pending}
            className="p-1 disabled:opacity-50"
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() =>
              start(async () => {
                setError(null);
                setValue(n);
                const res = await rateLessonAction(lessonId, n);
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                router.refresh();
              })
            }
          >
            <Star
              className={cn(
                "h-7 w-7 transition",
                (hover || value) >= n
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              )}
            />
          </button>
        ))}
      </div>
      {error ? (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      ) : null}
      {!canRate ? (
        <p className="mt-2 text-xs text-slate-400">Войдите, чтобы оценить урок</p>
      ) : null}
    </section>
  );
}
