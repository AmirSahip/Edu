import Link from "next/link";
import { Clock, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LessonCard({
  lesson,
  href,
}: {
  lesson: {
    slug: string;
    title: string;
    description: string;
    level: string;
    readingTime: number;
    isPremium?: boolean;
  };
  href?: string;
}) {
  const link = href ?? `/lessons/${lesson.slug}`;
  return (
    <Link href={link} className="block h-full">
      <Card className="h-full hover:-translate-y-1 hover:border-teal-200 hover:shadow-md dark:hover:border-teal-800">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="level">{lesson.level}</Badge>
            {lesson.isPremium ? (
              <Badge variant="secondary" className="gap-1">
                <Crown className="h-3 w-3" />
                Premium
              </Badge>
            ) : null}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {lesson.readingTime} мин
            </span>
          </div>
          <CardTitle className="text-base leading-snug">{lesson.title}</CardTitle>
          <CardDescription>{lesson.description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
