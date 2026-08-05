import { getStore } from "@/lib/db/store";
import { ArticleCard } from "@/components/cards/article-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Полезные статьи",
  description:
    "Статьи о методике, ошибках учеников и способах ускорить прогресс.",
  path: "/articles",
});

export const dynamic = "force-dynamic";

export default function ArticlesPage() {
  const articles = getStore()
    .articles.filter((a) => a.published)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([{ name: "Полезные статьи", path: "/articles" }])}
      />
      <Breadcrumbs items={[{ label: "Полезные статьи" }]} />
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Полезные статьи
        </h1>
        <p className="mt-3 max-w-3xl text-base text-slate-600 dark:text-slate-300">
          Короткие практичные материалы: методики, лайфхаки и разборы ошибок.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {articles.map((article) => (
          <ArticleCard
            key={article.id}
            article={{
              id: article.id,
              slug: article.slug,
              title: article.title,
              description: article.description,
              level: article.level ?? undefined,
              readingTime: article.readingTime,
              category: article.category,
              content: article.content,
              publishedAt: article.publishedAt,
              author: article.author,
            }}
          />
        ))}
      </div>
    </>
  );
}
