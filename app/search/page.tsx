import Link from "next/link";
import { searchContent } from "@/data/search";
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
  description: "Поиск уроков и статей по изучению английского языка.",
  path: "/search",
  noIndex: true,
});

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

const typeLabels = {
  lesson: "Урок",
  article: "Статья",
  section: "Раздел",
} as const;

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const results = searchContent(q);

  return (
    <>
      <Breadcrumbs items={[{ label: "Поиск" }]} />
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Поиск
        </h1>
        <p className="mt-2 text-slate-500">
          Найдите уроки, статьи и разделы портала.
        </p>
        <div className="mt-5 max-w-xl">
          <SearchBar defaultValue={q} />
        </div>
      </header>

      {!q ? (
        <p className="text-slate-500">Введите запрос, чтобы начать поиск.</p>
      ) : results.length === 0 ? (
        <p className="text-slate-500">
          По запросу «{q}» ничего не найдено. Попробуйте другое слово.
        </p>
      ) : (
        <section aria-live="polite">
          <p className="mb-4 text-sm text-slate-500">
            Найдено результатов: {results.length}
          </p>
          <div className="grid gap-3">
            {results.map((result) => (
              <Link key={result.id} href={result.href} className="block">
                <Card className="hover:border-teal-200 dark:hover:border-teal-800">
                  <CardHeader className="py-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{typeLabels[result.type]}</Badge>
                      {result.level ? (
                        <Badge variant="level">{result.level}</Badge>
                      ) : null}
                    </div>
                    <CardTitle className="text-base">{result.title}</CardTitle>
                    <CardDescription>{result.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
