"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { submitQuizAction } from "@/features/progress/actions/progress.actions";
import type { QuizQuestion } from "@/lib/db/types";

export function LessonQuiz({
  lessonId,
  questions,
  xpReward,
  canTake,
}: {
  lessonId: string;
  questions: QuizQuestion[];
  xpReward: number;
  canTake: boolean;
}) {
  const [answers, setAnswers] = useState<number[]>(
    () => questions.map(() => -1)
  );
  const [result, setResult] = useState<{
    score: number;
    total: number;
    percent: number;
    awardedXp: number;
    wrongWords: string[];
    passed: boolean;
  } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const allAnswered = useMemo(
    () => answers.every((a) => a >= 0),
    [answers]
  );

  if (!canTake) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Квиз после урока</h2>
        <p className="mt-2 text-sm text-slate-500">
          Войдите, чтобы пройти квиз и получить до {xpReward} XP.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        Квиз · {questions.length}{" "}
        {questions.length === 1
          ? "вопрос"
          : questions.length < 5
            ? "вопроса"
            : "вопросов"}{" "}
        · до {xpReward} XP
      </h2>
      <div className="mt-4 space-y-5">
        {questions.map((q, qi) => (
          <div key={q.id}>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {qi + 1}. {q.prompt}
            </p>
            <div className="mt-2 space-y-1.5">
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[qi] === oi}
                    onChange={() =>
                      setAnswers((prev) => {
                        const next = [...prev];
                        next[qi] = oi;
                        return next;
                      })
                    }
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Button
        className="mt-5"
        disabled={!allAnswered || pending}
        onClick={() =>
          start(async () => {
            const res = await submitQuizAction(lessonId, answers);
            setResult(res);
            router.refresh();
          })
        }
      >
        Проверить ответы
      </Button>
      {result ? (
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
          <p className="font-semibold">
            Результат: {result.score}/{result.total} ({result.percent}%)
          </p>
          {result.passed ? (
            <p className="mt-1 text-teal-700 dark:text-teal-300">
              Отлично! +{result.awardedXp} XP
            </p>
          ) : (
            <p className="mt-1 text-amber-700">Нужно ≥60%. Попробуйте ещё раз.</p>
          )}
          {result.wrongWords.length ? (
            <p className="mt-2 text-slate-500">
              Добавлено к повторению: {result.wrongWords.join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
