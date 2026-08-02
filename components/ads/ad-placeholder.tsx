import { cn } from "@/lib/utils";

interface AdPlaceholderProps {
  size: "300x250" | "300x600" | "responsive";
  className?: string;
}

const sizeStyles: Record<AdPlaceholderProps["size"], string> = {
  "300x250": "h-[250px] w-full max-w-[300px]",
  "300x600": "h-[600px] w-full max-w-[300px]",
  responsive: "min-h-[100px] w-full",
};

const sizeLabels: Record<AdPlaceholderProps["size"], string> = {
  "300x250": "Ad Banner 300×250",
  "300x600": "Ad Banner 300×600",
  responsive: "Ad Banner Responsive",
};

export function AdPlaceholder({ size, className }: AdPlaceholderProps) {
  return (
    <aside
      aria-label="Рекламное место"
      className={cn(
        "mx-auto flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center dark:border-slate-700 dark:bg-slate-900/60",
        sizeStyles[size],
        className
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Google AdSense
      </p>
      <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
        {sizeLabels[size]}
      </p>
      <p className="mt-2 max-w-[200px] text-[11px] leading-relaxed text-slate-400">
        Placeholder — сюда будет вставлен код рекламы
      </p>
    </aside>
  );
}
