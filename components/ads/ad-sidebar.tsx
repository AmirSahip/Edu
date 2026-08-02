import { AdPlaceholder } from "@/components/ads/ad-placeholder";

export function AdSidebar() {
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-20 flex w-[300px] flex-col gap-6">
        <AdPlaceholder size="300x250" />
        <AdPlaceholder size="300x600" />
        <AdPlaceholder size="responsive" className="min-h-[120px]" />
      </div>
    </aside>
  );
}
