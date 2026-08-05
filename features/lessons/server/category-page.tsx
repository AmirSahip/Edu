import Link from "next/link";
import { Clock, Crown } from "lucide-react";
import {
  getCategoryBySlug,
  getLessonsByCategorySlug,
} from "@/features/lessons/services/lesson.service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdBanner } from "@/features/ads/components/ad-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { pageContents } from "@/data/pages";
import type { SectionSlug } from "@/types";

export function createCategoryPage(slug: SectionSlug) {
  const staticPage = pageContents[slug];

  async function Page() {
    const category = getCategoryBySlug(slug);
    if (!category && !staticPage) notFound();

    const title = category?.title ?? staticPage.title;
    const intro = category?.description ?? staticPage.intro;
    const lessons = getLessonsByCategorySlug(slug);

    return (
      <>
        <JsonLd
          data={breadcrumbJsonLd([{ name: title, path: `/${slug}` }])}
        />
        <Breadcrumbs items={[{ label: title }]} />
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {intro}
          </p>
        </header>

        <div className="mb-8 xl:hidden">
          <AdBanner size="responsive" className="min-h-[90px]" />
        </div>

        {staticPage.topics.length > 0 ? (
          <section className="mb-12">
            <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
              Темы раздела
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {staticPage.topics.map((topic) => (
                <Card key={topic.title}>
                  <CardHeader>
                    <CardTitle className="text-base">{topic.title}</CardTitle>
                    <CardDescription>{topic.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
            Уроки
          </h2>
          <div className="grid gap-4">
            {lessons.map((lesson) => (
              <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
                <Card className="hover:border-teal-200 dark:hover:border-teal-800">
                  <CardHeader>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge variant="level">{lesson.level}</Badge>
                      {lesson.isPremium ? (
                        <Badge variant="secondary" className="gap-1">
                          <Crown className="h-3 w-3" />
                          Premium
                        </Badge>
                      ) : null}
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {lesson.readingTime} мин · +{lesson.xpReward} XP
                      </span>
                    </div>
                    <CardTitle className="text-lg">{lesson.title}</CardTitle>
                    <CardDescription>{lesson.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
            {lessons.length === 0 ? (
              <p className="text-sm text-slate-500">
                Уроки скоро появятся. Посмотрите{" "}
                <Link href="/articles" className="text-teal-700 underline">
                  статьи
                </Link>
                .
              </p>
            ) : null}
          </div>
        </section>
      </>
    );
  }

  return {
    metadata: buildMetadata({
      title: staticPage.title,
      description: staticPage.description,
      path: `/${slug}`,
    }),
    Page,
  };
}
