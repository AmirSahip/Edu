import { AdBanner } from "@/features/ads/components/ad-banner";

export function AdSidebar({ hideAds = false }: { hideAds?: boolean }) {
  if (hideAds) return null;
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-20 flex w-[300px] flex-col gap-6">
        <AdBanner size="300x250" />
        <AdBanner size="300x600" />
        <AdBanner size="responsive" className="min-h-[120px]" />
      </div>
    </aside>
  );
}
