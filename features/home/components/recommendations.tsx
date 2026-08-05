import { LessonCard } from "@/components/cards/lesson-card";

export function Recommendations({
  lessons,
}: {
  lessons: {
    id: string;
    slug: string;
    title: string;
    description: string;
    level: string;
    readingTime: number;
    isPremium?: boolean;
  }[];
}) {
  if (!lessons.length) return null;
  return (
    <section className="mt-14" aria-labelledby="reco-heading">
      <div className="mb-6">
        <h2
          id="reco-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Рекомендации
        </h2>
        <p className="mt-1 text-slate-500">
          Персональная подборка на основе вашего прогресса.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {lessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </div>
    </section>
  );
}
