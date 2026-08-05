import { cn } from "@/lib/utils";

type AdSize = "300x250" | "300x600" | "responsive" | "leaderboard";

const sizeClass: Record<AdSize, string> = {
  "300x250": "h-[250px] w-full max-w-[300px]",
  "300x600": "h-[600px] w-full max-w-[300px]",
  responsive: "min-h-[100px] w-full",
  leaderboard: "min-h-[90px] w-full max-w-[728px]",
};

const sizeLabel: Record<AdSize, string> = {
  "300x250": "300×250",
  "300x600": "300×600",
  responsive: "Responsive",
  leaderboard: "728×90",
};

/**
 * Replace inner content with Google AdSense <ins> when ready.
 * Keep this API stable so call-sites never change.
 */
export function AdBanner({
  size = "responsive",
  className,
  premiumHidden = false,
}: {
  size?: AdSize;
  className?: string;
  /** Hide ads for premium users when true and slot is marked free-only by parent */
  premiumHidden?: boolean;
}) {
  if (premiumHidden) return null;

  return (
    <aside
      aria-label="Реклама"
      data-ad-slot={size}
      className={cn(
        "mx-auto flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center dark:border-slate-700 dark:bg-slate-900/60",
        sizeClass[size],
        className
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Google AdSense
      </p>
      <p className="mt-1 text-sm font-medium text-slate-500">
        AdBanner {sizeLabel[size]}
      </p>
    </aside>
  );
}
