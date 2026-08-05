import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import {
  adminListUsers,
  adminStats,
} from "@/features/admin/services/admin.service";
import {
  adminSaveArticleAction,
  adminSaveCategoryAction,
  adminSaveLessonAction,
  adminSetSubscriptionAction,
} from "@/features/admin/actions/admin.actions";
import { getCategories, listPublishedLessons } from "@/features/lessons/services/lesson.service";
import { getStore } from "@/lib/db/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Админ-панель",
  path: "/admin",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const stats = adminStats();
  const users = adminListUsers();
  const categories = getCategories();
  const lessons = listPublishedLessons();
  const articles = getStore().articles;

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Админ-панель
        </h1>
        <p className="mt-2 text-slate-500">
          Управление контентом, пользователями и статистикой
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(stats).map(([key, value]) => (
          <div
            key={key}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs uppercase tracking-wide text-slate-400">{key}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <FormBlock title="Создать / обновить урок">
          <form action={adminSaveLessonAction} className="space-y-2">
            <Input name="title" placeholder="Название" required />
            <Input name="slug" placeholder="slug" required />
            <Input name="description" placeholder="Описание" required />
            <textarea
              name="content"
              required
              placeholder="Контент"
              className="min-h-28 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <select
              name="categoryId"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              defaultValue={categories[0]?.id}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <select
                name="level"
                defaultValue="A1"
                className="h-11 rounded-xl border border-slate-200 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <Input name="readingTime" type="number" defaultValue={10} />
              <Input name="xpReward" type="number" defaultValue={20} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isPremium" /> Premium
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isPopular" /> Популярный
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="published" defaultChecked /> Опубликован
            </label>
            <Button type="submit">Сохранить урок</Button>
          </form>
        </FormBlock>

        <FormBlock title="Создать статью">
          <form action={adminSaveArticleAction} className="space-y-2">
            <Input name="title" placeholder="Заголовок" required />
            <Input name="slug" placeholder="slug" required />
            <Input name="description" placeholder="Описание" required />
            <Input name="category" placeholder="Категория" defaultValue="Методика" />
            <Input name="readingTime" type="number" defaultValue={7} />
            <textarea
              name="content"
              required
              placeholder="Текст"
              className="min-h-28 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="published" defaultChecked /> Опубликована
            </label>
            <Button type="submit">Сохранить статью</Button>
          </form>
        </FormBlock>

        <FormBlock title="Категория">
          <form action={adminSaveCategoryAction} className="space-y-2">
            <Input name="title" placeholder="Название" required />
            <Input name="titleEn" placeholder="English title" required />
            <Input name="slug" placeholder="slug" required />
            <Input name="description" placeholder="Описание" required />
            <Input name="icon" placeholder="Icon (BookOpen)" defaultValue="BookOpen" />
            <Button type="submit">Сохранить категорию</Button>
          </form>
        </FormBlock>

        <FormBlock title="Пользователи">
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-sm dark:border-slate-800"
              >
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-slate-500">
                    {u.email} · {u.role} · {u.subscription} · {u.xp} XP
                  </p>
                </div>
                <form
                  action={async () => {
                    "use server";
                    await adminSetSubscriptionAction(
                      u.id,
                      u.subscription === "PREMIUM" ? "FREE" : "PREMIUM"
                    );
                  }}
                >
                  <Button type="submit" size="sm" variant="outline">
                    Toggle Premium
                  </Button>
                </form>
              </div>
            ))}
          </div>
        </FormBlock>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Уроки ({lessons.length})</h2>
        <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
          {lessons.map((l) => (
            <li key={l.id}>
              {l.title} · {l.isPremium ? "Premium" : "Free"} · /lessons/{l.slug}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold">Статьи ({articles.length})</h2>
        <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
          {articles.map((a) => (
            <li key={a.id}>
              {a.title} · /articles/{a.slug}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function FormBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </div>
  );
}
