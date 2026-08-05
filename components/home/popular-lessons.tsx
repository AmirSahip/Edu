import { LessonCard } from "@/components/cards/lesson-card";

export function PopularLessons({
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
  return (
    <section className="mt-14" aria-labelledby="popular-lessons-heading">
      <div className="mb-6">
        <h2
          id="popular-lessons-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Популярные уроки
        </h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Самые востребованные материалы среди учеников.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {lessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </div>
    </section>
  );
}
