import { listWords, isWordSaved } from "@/features/vocabulary/services/vocabulary.service";
import { getOptionalUser } from "@/features/auth/services/session";
import { SpeakButton } from "@/features/vocabulary/components/speak-button";
import { saveWordAction } from "@/features/progress/actions/progress.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Английский словарь",
  description:
    "Учебный словарь: перевод, транскрипция, часть речи, примеры и синонимы.",
  path: "/dictionary",
});

export const dynamic = "force-dynamic";

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const user = await getOptionalUser();
  const words = listWords(q).map((word) => ({
    ...word,
    saved: user ? isWordSaved(user.id, word.id) : false,
  }));

  return (
    <div>
      <Breadcrumbs items={[{ label: "Словарь" }]} />
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
        Словарь
      </h1>
      <p className="mt-2 max-w-2xl text-slate-500">
        Перевод, транскрипция, часть речи, примеры и синонимы. Кнопка 🔊 —
        произношение (TTS).
      </p>
      <form className="mt-6 max-w-md" action="/dictionary" method="get">
        <Input name="q" defaultValue={q} placeholder="Найти слово..." />
      </form>

      <div className="mt-8 space-y-3">
        {words.map((word) => (
          <article
            key={word.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold">{word.word}</h2>
                  <SpeakButton text={word.word} />
                  <Badge variant="secondary">{word.partOfSpeech}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{word.transcription}</p>
                <p className="mt-2 text-base text-slate-800 dark:text-slate-200">
                  {word.translation}
                </p>
                {word.examples.length ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                    {word.examples.map((ex) => (
                      <li key={ex}>{ex}</li>
                    ))}
                  </ul>
                ) : null}
                {word.synonyms.length ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Синонимы: {word.synonyms.join(", ")}
                  </p>
                ) : null}
              </div>
              {user && !word.saved ? (
                <form
                  action={async () => {
                    "use server";
                    await saveWordAction(word.id);
                  }}
                >
                  <Button type="submit" size="sm" variant="outline">
                    В мой словарь
                  </Button>
                </form>
              ) : null}
              {word.saved ? <Badge variant="default">Сохранено</Badge> : null}
            </div>
          </article>
        ))}
        {words.length === 0 ? (
          <p className="text-sm text-slate-500">Ничего не найдено.</p>
        ) : null}
      </div>
    </div>
  );
}
