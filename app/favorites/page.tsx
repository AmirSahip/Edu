import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import { listFavorites } from "@/features/progress/services/favorites.service";
import { LessonCard } from "@/components/cards/lesson-card";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Избранное",
  path: "/favorites",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const favorites = await listFavorites(session.user.id);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
        Избранное
      </h1>
      <p className="mt-2 text-slate-500">Сохранённые уроки</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {favorites.map((f) =>
          f ? <LessonCard key={f.id} lesson={f.lesson} /> : null
        )}
        {favorites.length === 0 ? (
          <p className="text-sm text-slate-500">Пока пусто. Добавьте урок ⭐</p>
        ) : null}
      </div>
    </div>
  );
}
