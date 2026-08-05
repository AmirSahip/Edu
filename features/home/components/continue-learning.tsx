import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ContinueLearning({
  lesson,
  percent,
}: {
  lesson: {
    slug: string;
    title: string;
    description: string;
    level: string;
    categoryTitle: string;
  };
  percent: number;
}) {
  return (
    <section className="mt-12" aria-labelledby="continue-heading">
      <div className="mb-4 flex items-center gap-2">
        <BookOpenCheck className="h-5 w-5 text-teal-600" />
        <h2
          id="continue-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Продолжить обучение
        </h2>
      </div>
      <Card className="overflow-hidden border-teal-200 bg-gradient-to-br from-white to-teal-50/50 dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/20">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge variant="level">{lesson.level}</Badge>
              <Badge variant="secondary">{lesson.categoryTitle}</Badge>
            </div>
            <CardTitle>{lesson.title}</CardTitle>
            <CardDescription className="mt-1 max-w-xl">
              {lesson.description}
            </CardDescription>
            <div className="mt-3 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-teal-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">{percent}% пройдено</p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link href={`/lessons/${lesson.slug}`}>
              Продолжить
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
      </Card>
    </section>
  );
}
