import { cn } from "@/lib/utils";

export function AchievementCard({
  title,
  description,
  icon,
  unlocked,
}: {
  title: string;
  description: string;
  icon: string;
  unlocked?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition",
        unlocked
          ? "border-teal-200 bg-gradient-to-br from-teal-50 to-white shadow-sm dark:border-teal-800 dark:from-teal-950/40 dark:to-slate-900"
          : "border-slate-200 bg-slate-50 opacity-70 dark:border-slate-800 dark:bg-slate-900/40"
      )}
    >
      <div className="text-2xl">{icon}</div>
      <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {unlocked ? "Получено" : "Ещё не открыто"}
      </p>
    </div>
  );
}
