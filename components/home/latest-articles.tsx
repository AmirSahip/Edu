import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/cards/article-card";
import { Button } from "@/components/ui/button";
import type { DbArticle } from "@/lib/db/types";

export function LatestArticles({ articles }: { articles: DbArticle[] }) {
  return (
    <section className="mt-14 mb-8" aria-labelledby="latest-articles-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="latest-articles-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Последние статьи
          </h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Советы, разборы ошибок и методики обучения.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/articles">
            Все статьи
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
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
    </section>
  );
}
