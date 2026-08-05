import { Hero } from "@/components/home/hero";
import { SectionsGrid } from "@/components/home/sections-grid";
import { PopularLessons } from "@/components/home/popular-lessons";
import { LatestArticles } from "@/components/home/latest-articles";
import { AdBanner } from "@/features/ads/components/ad-banner";
import { ContinueLearning } from "@/features/home/components/continue-learning";
import { Recommendations } from "@/features/home/components/recommendations";
import { getOptionalUser } from "@/features/auth/services/session";
import {
  getContinueLesson,
  getPopularLessons,
  getRecommendations,
  getCategories,
} from "@/features/lessons/services/lesson.service";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/constants";
import { getStore } from "@/lib/db/store";
import { JsonLd } from "@/components/seo/json-ld";
import { courseJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: `${SITE_NAME} — изучайте английский бесплатно`,
  path: "/",
});

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getOptionalUser();
  const continueData = user ? await getContinueLesson(user.id) : null;
  const recommendations = await getRecommendations(user?.id, 4);
  const hideAds = user?.subscription === "PREMIUM";

  return (
    <div className="animate-fade-up">
      <JsonLd data={courseJsonLd()} />
      <Hero />
      {!hideAds ? (
        <div className="mt-8 xl:hidden">
          <AdBanner size="responsive" className="min-h-[90px]" />
        </div>
      ) : null}
      {continueData ? (
        <ContinueLearning
          lesson={continueData.lesson}
          percent={continueData.progress.percent}
        />
      ) : null}
      <SectionsGrid categories={getCategories()} />
      <PopularLessons lessons={getPopularLessons()} />
      <Recommendations lessons={recommendations} />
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
