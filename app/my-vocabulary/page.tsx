import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import { listUserVocabulary } from "@/features/vocabulary/services/vocabulary.service";
import { SpeakButton } from "@/features/vocabulary/components/speak-button";
import { removeWordAction } from "@/features/progress/actions/progress.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Мой словарь",
  path: "/my-vocabulary",
  noIndex: true,
});

export const dynamic = "force-dynamic";

export default async function MyVocabularyPage({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { review } = await searchParams;
  const onlyReview = review === "1";
  const items = listUserVocabulary(session.user.id, onlyReview);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Мой словарь
          </h1>
          <p className="mt-2 text-slate-500">
            Сохранённые слова и раздел «Нужно повторить»
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant={onlyReview ? "outline" : "secondary"} size="sm">
            <a href="/my-vocabulary">Все</a>
          </Button>
          <Button asChild variant={onlyReview ? "secondary" : "outline"} size="sm">
            <a href="/my-vocabulary?review=1">Нужно повторить</a>
          </Button>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {items.map((item) =>
          item ? (
            <article
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{item.word.word}</h2>
                  <SpeakButton text={item.word.word} />
                  {item.needsReview ? (
                    <Badge variant="secondary">Повторить</Badge>
                  ) : null}
                </div>
                <p className="text-sm text-slate-500">
                  {item.word.transcription} · {item.word.partOfSpeech}
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {item.word.translation}
                </p>
              </div>
              <form
                action={async () => {
                  "use server";
                  await removeWordAction(item.word.id);
                }}
              >
                <Button type="submit" variant="outline" size="sm">
                  Удалить
                </Button>
              </form>
            </article>
          ) : null
        )}
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">
            Словарь пуст. Добавьте слова на странице Словарь.
          </p>
        ) : null}
      </div>
    </div>
  );
}
