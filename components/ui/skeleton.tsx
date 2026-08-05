import { cn } from "@/lib/utils";

export function Skeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800",
        className
      )}
    />
  );
}

export function HomePageSkeleton() {
  return (
    <div className="space-y-10 animate-fade-up">
      <Skeleton className="h-56 w-full rounded-[28px] sm:h-64" />
      <div>
        <Skeleton className="mb-4 h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      </div>
      <div>
        <Skeleton className="mb-4 h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-fade-up">
      <Skeleton className="h-40 w-full rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-28 w-full" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}

export function LessonPageSkeleton() {
  return (
    <div className="space-y-6 animate-fade-up">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-10 w-3/4 max-w-xl" />
      <Skeleton className="h-5 w-full max-w-2xl" />
      <div className="flex gap-2">
        <Skeleton className="h-11 w-32" />
        <Skeleton className="h-11 w-32" />
        <Skeleton className="h-11 w-36" />
      </div>
      <Skeleton className="h-64 w-full max-w-3xl" />
      <Skeleton className="h-48 w-full max-w-3xl" />
    </div>
  );
}

export function ArticlePageSkeleton() {
  return (
    <div className="space-y-6 animate-fade-up">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-10 w-4/5 max-w-2xl" />
      <Skeleton className="h-5 w-full max-w-xl" />
      <Skeleton className="h-72 w-full max-w-3xl" />
    </div>
  );
}

export function CardsGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-36" />
      ))}
    </div>
  );
}
