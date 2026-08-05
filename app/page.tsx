import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import { SectionsGrid } from "@/components/home/sections-grid";
import { PopularLessons } from "@/components/home/popular-lessons";
import { LatestArticles } from "@/components/home/latest-articles";
import { HomePersonalized } from "@/features/home/components/home-personalized";
import {
  getPopularLessons,
  getCategories,
} from "@/features/lessons/services/lesson.service";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/constants";
import { getStore } from "@/lib/db/store";
import { JsonLd } from "@/components/seo/json-ld";
import { courseJsonLd } from "@/lib/seo";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = buildMetadata({
  title: `${SITE_NAME} — изучайте английский бесплатно`,
  path: "/",
});

export const dynamic = "force-dynamic";

function PersonalizedFallback() {
  return (
    <div className="mt-8 space-y-6">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="animate-fade-up">
      <JsonLd data={courseJsonLd()} />
      <Hero />
      <Suspense fallback={<PersonalizedFallback />}>
        <HomePersonalized />
      </Suspense>
      <SectionsGrid categories={getCategories()} />
      <PopularLessons lessons={getPopularLessons()} />
      <LatestArticles
        articles={getStore()
          .articles.filter((a) => a.published)
          .sort(
            (a, b) =>
              +new Date(b.publishedAt) - +new Date(a.publishedAt)
          )
          .slice(0, 4)}
      />
    </div>
  );
}
