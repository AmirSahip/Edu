import Link from "next/link";
import { searchAll } from "@/features/search/services/search.service";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SearchBar } from "@/components/layout/search-bar";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Поиск",
  description: "Поиск уроков, статей, слов, фраз и категорий.",
  path: "/search",
  noIndex: true,
});

export const dynamic = "force-dynamic";

const typeLabels = {
  lesson: "Урок",
  article: "Статья",
  word: "Слово",
  phrase: "Фраза",
  category: "Раздел",
} as const;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = searchAll(q);

  return (
    <>
      <Breadcrumbs items={[{ label: "Поиск" }]} />
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Поиск
        </h1>
        <p className="mt-2 text-slate-500">
          Уроки, статьи, слова, фразы и категории
        </p>
        <div className="mt-5 max-w-xl">
          <SearchBar defaultValue={q} />
        </div>
      </header>

      {!q ? (
        <p className="text-slate-500">Введите запрос.</p>
      ) : results.length === 0 ? (
        <p className="text-slate-500">По запросу «{q}» ничего не найдено.</p>
      ) : (
        <div className="grid gap-3">
          <p className="text-sm text-slate-500">Найдено: {results.length}</p>
          {results.map((result) => (
            <Link key={result.id} href={result.href}>
              <Card className="hover:border-teal-200 dark:hover:border-teal-800">
                <CardHeader className="py-4">
                  <div className="mb-2 flex gap-2">
                    <Badge variant="secondary">{typeLabels[result.type]}</Badge>
                    {result.meta ? (
                      <Badge variant="level">{result.meta}</Badge>
                    ) : null}
                  </div>
                  <CardTitle className="text-base">{result.title}</CardTitle>
                  <CardDescription>{result.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
