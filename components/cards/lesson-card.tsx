import Link from "next/link";
import { Clock } from "lucide-react";
import type { Lesson } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <Link href={`/${lesson.section}`} className="block h-full">
      <Card className="h-full hover:-translate-y-1 hover:border-teal-200 hover:shadow-md dark:hover:border-teal-800">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="level">{lesson.level}</Badge>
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
