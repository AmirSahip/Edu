import type { Section } from "@/types";

export const sections: Section[] = [
  {
    slug: "grammar",
    title: "Грамматика",
    titleEn: "Grammar",
    description:
      "Понятные объяснения правил, таблиц и типичных ошибок с примерами.",
    href: "/grammar",
    icon: "BookOpen",
    color: "from-teal-500/15 to-cyan-500/10",
  },
  {
    slug: "vocabulary",
    title: "Лексика",
    titleEn: "Vocabulary",
    description:
      "Тематические наборы слов, устойчивые выражения и активный словарь.",
    href: "/vocabulary",
    icon: "Library",
    color: "from-sky-500/15 to-blue-500/10",
  },
  {
    slug: "phonetics",
    title: "Фонетика",
    titleEn: "Phonetics",
    description:
      "Звуки английского, транскрипция и упражнения на произношение.",
    href: "/phonetics",
    icon: "CaseSensitive",
    color: "from-emerald-500/15 to-teal-500/10",
  },
  {
    slug: "dictionary",
    title: "Словарь",
    titleEn: "Dictionary",
    description:
      "Быстрый поиск значений, примеры употребления и синонимы.",
    href: "/dictionary",
    icon: "NotebookPen",
    color: "from-amber-500/15 to-orange-500/10",
  },
  {
    slug: "exercises",
    title: "Упражнения",
    titleEn: "Exercises",
    description:
      "Интерактивная практика грамматики, лексики и понимания текста.",
    href: "/exercises",
    icon: "Puzzle",
    color: "from-violet-500/15 to-fuchsia-500/10",
  },
  {
    slug: "listening",
    title: "Аудирование",
    titleEn: "Listening",
    description:
      "Аудиоуроки, диалоги и задания на понимание речи носителей.",
    href: "/listening",
    icon: "Headphones",
    color: "from-rose-500/15 to-pink-500/10",
  },
];

export function getSectionBySlug(slug: string): Section | undefined {
  return sections.find((section) => section.slug === slug);
}
