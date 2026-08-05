import { getCategories } from "@/features/lessons/services/lesson.service";
import { listPublishedLessons } from "@/features/lessons/services/lesson.service";
import { getStore } from "@/lib/db/store";
import { listWords } from "@/features/vocabulary/services/vocabulary.service";

export type SearchHit = {
  id: string;
  title: string;
  description: string;
  href: string;
  type: "lesson" | "article" | "word" | "phrase" | "category";
  meta?: string;
};

export function searchAll(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const cat of getCategories()) {
    if (
      cat.title.toLowerCase().includes(q) ||
      cat.titleEn.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `cat-${cat.id}`,
        title: cat.title,
        description: cat.description,
        href: `/${cat.slug}`,
        type: "category",
        meta: cat.titleEn,
      });
    }
  }

  for (const lesson of listPublishedLessons()) {
    if (
      lesson.title.toLowerCase().includes(q) ||
      lesson.description.toLowerCase().includes(q) ||
      lesson.content.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `lesson-${lesson.id}`,
        title: lesson.title,
        description: lesson.description,
        href: `/lessons/${lesson.slug}`,
        type: "lesson",
        meta: lesson.level,
      });
    }
  }

  for (const article of getStore().articles.filter((a) => a.published)) {
    if (
      article.title.toLowerCase().includes(q) ||
      article.description.toLowerCase().includes(q) ||
      article.content.toLowerCase().includes(q)
    ) {
      hits.push({
        id: `article-${article.id}`,
        title: article.title,
        description: article.description,
        href: `/articles/${article.slug}`,
        type: "article",
        meta: article.category,
      });
    }
  }

  for (const word of listWords(q)) {
    hits.push({
      id: `word-${word.id}`,
      title: word.word,
      description: `${word.translation} · ${word.transcription}`,
      href: `/dictionary?q=${encodeURIComponent(word.word)}`,
      type: word.partOfSpeech === "phrase" || word.word.includes(" ") ? "phrase" : "word",
      meta: word.partOfSpeech,
    });
  }

  return hits.slice(0, 40);
}
