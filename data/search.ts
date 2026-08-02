import { getAllArticles } from "@/data/articles";
import { getAllLessons } from "@/data/lessons";
import { sections } from "@/data/sections";
import type { SearchResult } from "@/types";

export function searchContent(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const lessonResults: SearchResult[] = getAllLessons()
    .filter(
      (lesson) =>
        lesson.title.toLowerCase().includes(q) ||
        lesson.description.toLowerCase().includes(q) ||
        lesson.content.toLowerCase().includes(q)
    )
    .map((lesson) => ({
      id: `lesson-${lesson.id}`,
      title: lesson.title,
      description: lesson.description,
      href: `/${lesson.section}`,
      type: "lesson" as const,
      level: lesson.level,
    }));

  const articleResults: SearchResult[] = getAllArticles()
    .filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q)
    )
    .map((article) => ({
      id: `article-${article.id}`,
      title: article.title,
      description: article.description,
      href: `/articles/${article.slug}`,
      type: "article" as const,
      level: article.level,
    }));

  const sectionResults: SearchResult[] = sections
    .filter(
      (section) =>
        section.title.toLowerCase().includes(q) ||
        section.titleEn.toLowerCase().includes(q) ||
        section.description.toLowerCase().includes(q)
    )
    .map((section) => ({
      id: `section-${section.slug}`,
      title: section.title,
      description: section.description,
      href: section.href,
      type: "section" as const,
    }));

  return [...sectionResults, ...lessonResults, ...articleResults];
}
