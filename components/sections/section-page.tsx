import Link from "next/link";
import { Clock } from "lucide-react";
import type { SectionSlug } from "@/types";
import { pageContents } from "@/data/pages";
import { getLessonsBySection } from "@/data/lessons";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdPlaceholder } from "@/components/ads/ad-placeholder";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";

export function SectionPage({ slug }: { slug: SectionSlug }) {
  const page = pageContents[slug];
  const lessons = getLessonsBySection(slug);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: page.title, path: `/${slug}` },
        ])}
      />
      <Breadcrumbs items={[{ label: page.title }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {page.title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {page.intro}
        </p>
      </header>

      <div className="mb-8 xl:hidden">
        <AdPlaceholder size="responsive" className="min-h-[90px]" />
      </div>

      {page.topics.length > 0 ? (
        <section className="mb-12" aria-labelledby="topics-heading">
          <h2
            id="topics-heading"
            className="mb-4 text-xl font-semibold text-slate-900 dark:text-white"
          >
            Темы раздела
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {page.topics.map((topic) => (
              <Card key={topic.title} className="hover:border-teal-200 dark:hover:border-teal-800">
                <CardHeader>
                  <CardTitle className="text-base">{topic.title}</CardTitle>
                  <CardDescription>{topic.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {lessons.length > 0 ? (
        <section aria-labelledby="lessons-heading">
          <h2
            id="lessons-heading"
            className="mb-4 text-xl font-semibold text-slate-900 dark:text-white"
          >
            Уроки
          </h2>
          <div className="grid gap-4">
            {lessons.map((lesson) => (
              <article key={lesson.id}>
                <Card className="hover:border-teal-200 dark:hover:border-teal-800">
                  <CardHeader>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge variant="level">{lesson.level}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {lesson.readingTime} мин
                      </span>
                    </div>
                    <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    <CardDescription>{lesson.description}</CardDescription>
                    <p className="pt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {lesson.content}
                    </p>
                  </CardHeader>
                </Card>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Демонстрационный контент
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Здесь появятся полноценные уроки раздела. Пока можете изучить{" "}
            <Link href="/articles" className="font-medium text-teal-700 hover:underline dark:text-teal-400">
              полезные статьи
            </Link>
            .
          </p>
        </section>
      )}
    </>
  );
}
