import Link from "next/link";
import { Clock } from "lucide-react";
import type { Article } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/articles/${article.slug}`} className="block h-full">
      <Card className="h-full hover:-translate-y-1 hover:border-teal-200 hover:shadow-md dark:hover:border-teal-800">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{article.category}</Badge>
            {article.level ? <Badge variant="level">{article.level}</Badge> : null}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {article.readingTime} мин
            </span>
          </div>
          <CardTitle className="text-base leading-snug">{article.title}</CardTitle>
          <CardDescription>{article.description}</CardDescription>
          <p className="pt-2 text-xs text-slate-400">
            {formatDate(article.publishedAt)} · {article.author}
          </p>
        </CardHeader>
      </Card>
    </Link>
  );
}
