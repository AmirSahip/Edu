import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Section } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getIcon } from "@/components/sidebar/icons";
import { cn } from "@/lib/utils";

export function SectionCard({ section }: { section: Section }) {
  const Icon = getIcon(section.icon);

  return (
    <Card
      className={cn(
        "group relative overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/10 dark:hover:shadow-none dark:hover:border-teal-800"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70 transition-opacity duration-300 group-hover:opacity-100",
          section.color
        )}
      />
      <CardHeader className="relative">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 shadow-sm ring-1 ring-slate-200/60 transition-transform duration-300 group-hover:scale-110 dark:bg-slate-900 dark:ring-slate-700">
          <Icon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
        </div>
        <CardTitle>{section.titleEn}</CardTitle>
        <CardDescription>{section.description}</CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {section.title}
        </p>
      </CardContent>
      <CardFooter className="relative">
        <Button asChild variant="secondary" size="sm" className="gap-1.5">
          <Link href={section.href}>
            Открыть
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
