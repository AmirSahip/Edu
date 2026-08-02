import { getAllArticles, getLatestArticles } from "@/data/articles";
import { pageContents } from "@/data/pages";
import { ArticleCard } from "@/components/cards/article-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

const page = pageContents.articles;

export const metadata = buildMetadata({
  title: page.title,
  description: page.description,
  path: "/articles",
});

export default function ArticlesPage() {
  const articles = getLatestArticles(getAllArticles().length);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([{ name: "Полезные статьи", path: "/articles" }])}
      />
      <Breadcrumbs items={[{ label: "Полезные статьи" }]} />
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {page.title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {page.intro}
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </>
  );
}
