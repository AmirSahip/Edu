import { Hero } from "@/components/home/hero";
import { SectionsGrid } from "@/components/home/sections-grid";
import { PopularLessons } from "@/components/home/popular-lessons";
import { LatestArticles } from "@/components/home/latest-articles";
import { AdPlaceholder } from "@/components/ads/ad-placeholder";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/constants";

export const metadata = buildMetadata({
  title: `${SITE_NAME} — изучайте английский бесплатно`,
  path: "/",
});

export default function HomePage() {
  return (
    <div className="animate-fade-up">
      <Hero />
      <div className="mt-8 xl:hidden">
        <AdPlaceholder size="responsive" className="min-h-[90px]" />
      </div>
      <SectionsGrid />
      <PopularLessons />
      <LatestArticles />
    </div>
  );
}
