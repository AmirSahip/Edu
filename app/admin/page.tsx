import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import {
  adminListArticles,
  adminListLessons,
  adminListUsers,
  adminStats,
} from "@/features/admin/services/admin.service";
import {
  AdminArticleForm,
  AdminCategoryForm,
  AdminLessonForm,
  AdminUsersPanel,
} from "@/features/admin/components/admin-panels";
import { getCategories } from "@/features/lessons/services/lesson.service";
import { ensureCatalogSynced } from "@/lib/db/catalog-sync";
import { buildMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";

export const metadata = buildMetadata({
  title: "Админ-панель",
  path: "/admin",
  noIndex: true,
});

export const dynamic = "force-dynamic";

const STAT_LABELS: Record<string, string> = {
  users: "Пользователи",
  premiumUsers: "Premium",
  lessons: "Уроки",
  articles: "Статьи",
  words: "Слова",
  completedLessons: "Завершений",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  await ensureCatalogSynced();

  const { tab: rawTab } = await searchParams;
  const tab =
    rawTab === "lessons" || rawTab === "articles" || rawTab === "users"
      ? rawTab
      : "users";

  const [stats, users, lessons, articles] = await Promise.all([
    adminStats(),
    adminListUsers(),
    adminListLessons(),
    adminListArticles(),
  ]);
  const categories = getCategories();

  const tabs = [
    { id: "users" as const, label: "Пользователи" },
    { id: "lessons" as const, label: "Уроки" },
    { id: "articles" as const, label: "Статьи" },
  ];

  return (
    <div className="space-y-8 animate-fade-up">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Админ-панель
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          Пользователи и Premium, уроки и статьи для учителей. Данные сохраняются
          в Supabase и сразу видны на сайте.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(stats).map(([key, value]) => (
          <div
            key={key}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {STAT_LABELS[key] ?? key}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {value}
            </p>
          </div>
        ))}
      </section>

      <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            className={
              tab === t.id
                ? "rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white"
                : "rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            }
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "users" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Пользователи ({users.length})
          </h2>
          <AdminUsersPanel users={users} />
          <p className="mt-3 text-xs text-slate-400">
            После выдачи Premium пользователь получит доступ при следующем
            обновлении сессии (до ~1 мин) или после повторного входа.
          </p>
        </section>
      ) : null}

      {tab === "lessons" ? (
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold">Новый урок</h2>
            <AdminLessonForm categories={categories} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold">Категория</h2>
            <AdminCategoryForm />
            <h3 className="mb-3 mt-8 text-base font-semibold">
              Все уроки ({lessons.length})
            </h3>
            <ul className="max-h-[420px] space-y-2 overflow-y-auto text-sm">
              {lessons.map((l) => (
                <li
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2 dark:border-slate-800"
                >
                  <div>
                    <p className="font-medium">{l.title}</p>
                    <p className="text-xs text-slate-500">
                      /lessons/{l.slug} · {l.level}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {"hasQuiz" in l && l.hasQuiz ? (
                      <Badge variant="level">Квиз</Badge>
                    ) : null}
                    {l.isPremium ? <Badge variant="secondary">Premium</Badge> : null}
                    {l.published ? (
                      <Badge variant="default">Опубл.</Badge>
                    ) : (
                      <Badge variant="secondary">Черновик</Badge>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {tab === "articles" ? (
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold">
              Новая статья (для учителей)
            </h2>
            <AdminArticleForm />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold">
              Все статьи ({articles.length})
            </h2>
            <ul className="max-h-[520px] space-y-2 overflow-y-auto text-sm">
              {articles.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-slate-100 px-3 py-2 dark:border-slate-800"
                >
                  <p className="font-medium">{a.title}</p>
                  <p className="text-xs text-slate-500">
                    {a.author} · /articles/{a.slug} · {a.category}
                    {a.published ? "" : " · черновик"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}
