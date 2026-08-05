import { getStore, uid } from "@/lib/db/store";
import { evaluateAchievements } from "@/features/auth/services/user.service";

export function listWords(query?: string) {
  const q = query?.trim().toLowerCase() ?? "";
  return getStore()
    .words.filter((w) => {
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.translation.toLowerCase().includes(q) ||
        w.synonyms.some((s) => s.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.word.localeCompare(b.word));
}

export function getWordById(id: string) {
  return getStore().words.find((w) => w.id === id) ?? null;
}

export function getWordByText(word: string) {
  return (
    getStore().words.find(
      (w) => w.word.toLowerCase() === word.toLowerCase()
    ) ?? null
  );
}

export async function saveWordForUser(userId: string, wordId: string) {
  const store = getStore();
  const exists = store.userWords.find(
    (uw) => uw.userId === userId && uw.wordId === wordId
  );
  if (exists) return exists;
  const entry = {
    id: uid("uw"),
    userId,
    wordId,
    needsReview: false,
    createdAt: new Date().toISOString(),
  };
  store.userWords.push(entry);
  await evaluateAchievements(userId);
  return entry;
}

export function removeWordForUser(userId: string, wordId: string) {
  const store = getStore();
  store.userWords = store.userWords.filter(
    (uw) => !(uw.userId === userId && uw.wordId === wordId)
  );
}

export function listUserVocabulary(userId: string, onlyReview = false) {
  const store = getStore();
  return store.userWords
    .filter((uw) => uw.userId === userId && (!onlyReview || uw.needsReview))
    .map((uw) => {
      const word = store.words.find((w) => w.id === uw.wordId);
      return word ? { ...uw, word } : null;
    })
    .filter(Boolean)
    .sort((a, b) => +new Date(b!.createdAt) - +new Date(a!.createdAt));
}

export function markWordsForReview(userId: string, wordTexts: string[]) {
  const store = getStore();
  for (const text of wordTexts) {
    const word =
      store.words.find((w) => w.word.toLowerCase() === text.toLowerCase()) ??
      null;
    if (!word) {
      // create ad-hoc word entry for review
      const created = {
        id: uid("word"),
        word: text,
        translation: "К повторению",
        transcription: "",
        partOfSpeech: "unknown",
        examples: [],
        synonyms: [],
      };
      store.words.push(created);
      const existing = store.userWords.find(
        (uw) => uw.userId === userId && uw.wordId === created.id
      );
      if (existing) existing.needsReview = true;
      else {
        store.userWords.push({
          id: uid("uw"),
          userId,
          wordId: created.id,
          needsReview: true,
          createdAt: new Date().toISOString(),
        });
      }
      continue;
    }
    const existing = store.userWords.find(
      (uw) => uw.userId === userId && uw.wordId === word.id
    );
    if (existing) existing.needsReview = true;
    else {
      store.userWords.push({
        id: uid("uw"),
        userId,
        wordId: word.id,
        needsReview: true,
        createdAt: new Date().toISOString(),
      });
    }
  }
}

export function isWordSaved(userId: string, wordId: string) {
  return getStore().userWords.some(
    (uw) => uw.userId === userId && uw.wordId === wordId
  );
}
