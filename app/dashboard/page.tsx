import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import { getDashboardData } from "@/features/dashboard/services/dashboard.service";
import { XpBar } from "@/features/progress/components/xp-bar";
import { StreakBadge } from "@/features/progress/components/streak-badge";
import { AchievementCard } from "@/features/progress/components/achievement-card";
import { PremiumSubscriptionCard } from "@/features/subscription/components/premium-subscription-card";
import { LessonCard } from "@/components/cards/lesson-card";
import { Badge } from "@/components/ui/badge";
import { buildMetadata } from "@/lib/seo";
import { UserRound } from "lucide-react";

export const metadata = buildMetadata({
  title: "Личный кабинет",
  path: "/dashboard",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const data = await getDashboardData({
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    image: session.user.image,
    role: session.user.role,
    subscription: session.user.subscription,
  });

  const { user, completion, history, favorites, achievements, dailyStats } =
    data;

  return (
    <div className="space-y-8 animate-fade-up">
      <header className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <UserRound className="h-10 w-10" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {user.name}
            </h1>
            <Badge variant={user.subscription === "PREMIUM" ? "default" : "secondary"}>
              {user.subscription}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          <div className="mt-3 max-w-md">
            <XpBar {...user.xpProgress} />
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <StreakBadge streak={user.streak} />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {user.xp} XP · Level {user.level}
          </p>
        </div>
      </header>

      <PremiumSubscriptionCard
        subscription={user.subscription}
        expiresAt={user.subscriptionExpiresAt}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Пройдено уроков", value: `${completion.completed}` },
          { label: "Завершение курса", value: `${completion.percent}%` },
          { label: "Серия", value: `${user.streak} дн.` },
          { label: "XP", value: `${user.xp}` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
          Активность за 14 дней
        </h2>
        <div className="grid grid-cols-7 gap-2 sm:grid-cols-14">
          {dailyStats.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.xpEarned} XP`}
              className="flex flex-col items-center gap-1"
            >
              <div
                className="w-full rounded-lg bg-teal-100 dark:bg-teal-950"
                style={{
                  height: `${Math.max(12, Math.min(64, d.xpEarned / 2 + 12))}px`,
                  backgroundColor:
                    d.xpEarned > 0
                      ? `color-mix(in oklab, #14b8a6 ${Math.min(100, d.xpEarned)}%, #e2e8f0)`
                      : undefined,
                }}
              />
              <span className="text-[10px] text-slate-400">
                {d.date.slice(8)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
          Достижения
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {achievements.map((a) => (
            <AchievementCard
              key={a.id}
              title={a.title}
              description={a.description}
              icon={a.icon}
              unlocked={a.unlocked}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
          Недавние уроки
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {history.map((h) =>
            h ? <LessonCard key={h.id} lesson={h.lesson} /> : null
          )}
          {history.length === 0 ? (
            <p className="text-sm text-slate-500">История пока пуста.</p>
          ) : null}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
          Избранное
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {favorites.map((f) =>
            f ? <LessonCard key={f.id} lesson={f.lesson} /> : null
          )}
          {favorites.length === 0 ? (
            <p className="text-sm text-slate-500">Нет избранных уроков.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
