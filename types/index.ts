export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type SectionSlug =
  | "grammar"
  | "phonetics"
  | "vocabulary"
  | "dictionary"
  | "phrases"
  | "listening"
  | "tenses"
  | "levels"
  | "exercises"
  | "tests"
  | "articles";

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  description?: string;
}

export interface Section {
  slug: SectionSlug;
  title: string;
  titleEn: string;
  description: string;
  href: string;
  icon: string;
  color: string;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: Level;
  readingTime: number;
  section: SectionSlug;
  popular?: boolean;
  content: string;
  publishedAt: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  description: string;
  level?: Level;
  readingTime: number;
  category: string;
  content: string;
  publishedAt: string;
  author: string;
}

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  href: string;
  type: "lesson" | "article" | "section";
  level?: Level;
}
