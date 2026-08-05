import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function StreakBadge({
  streak,
  className,
}: {
  streak: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700 dark:bg-orange-950 dark:text-orange-300",
        className
      )}
    >
      <Flame className="h-4 w-4" />
      {streak} {streak === 1 ? "день" : streak < 5 ? "дня" : "дней"} подряд
    </div>
  );
}
