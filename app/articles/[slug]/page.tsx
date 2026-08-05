import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getStore } from "@/lib/db/store";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { articleJsonLd, breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getStore().articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = getStore().articles.find((a) => a.slug === slug);
  if (!article) return {};
  return buildMetadata({
    title: article.title,
    description: article.description,
    path: `/articles/${article.slug}`,
    type: "article",
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getStore().articles.find((a) => a.slug === slug && a.published);
  if (!article) notFound();

  return (
    <article>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Полезные статьи", path: "/articles" },
            { name: article.title, path: `/articles/${article.slug}` },
          ]),
          articleJsonLd(article),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Полезные статьи", href: "/articles" },
          { label: article.title },
        ]}
      />
      <header className="mb-8 max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{article.category}</Badge>
          {article.level ? <Badge variant="level">{article.level}</Badge> : null}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {article.readingTime} мин чтения
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {article.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          {article.description}
        </p>
        <p className="mt-4 text-sm text-slate-500">
          {article.author} · {formatDate(article.publishedAt)}
        </p>
      </header>
      <div className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 leading-8 text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:p-8">
        <p>{article.content}</p>
      </div>
    </article>
  );
}
