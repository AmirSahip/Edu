import type { Article } from "@/types";

export const articles: Article[] = [
  {
    id: "a1",
    slug: "how-to-learn-english-effectively",
    title: "Как эффективно учить английский каждый день",
    description:
      "Практичная система из 30 минут в день: грамматика, лексика и говорение.",
    level: "A2",
    readingTime: 7,
    category: "Методика",
    author: "Анна Смирнова",
    publishedAt: "2026-07-28",
    content:
      "Короткие ежедневные сессии работают лучше редких марафонов. Разделите 30 минут: 10 — грамматика, 10 — слова в контексте, 10 — говорение или аудирование. Фиксируйте прогресс в дневнике.",
  },
  {
    id: "a2",
    slug: "common-mistakes-russians",
    title: "10 типичных ошибок русскоязычных учеников",
    description:
      "От путаницы с артиклями до кальки с русского — и как их исправить.",
    level: "B1",
    readingTime: 9,
    category: "Грамматика",
    author: "Игорь Петров",
    publishedAt: "2026-07-22",
    content:
      "Частые ошибки: I am agree → I agree; in Monday → on Monday; the life is beautiful → life is beautiful. Читайте примеры вслух и создавайте свои предложения.",
  },
  {
    id: "a3",
    slug: "improve-listening-skills",
    title: "Как прокачать аудирование с нуля",
    description:
      "От замедленного аудио до подкастов: пошаговый план на 4 недели.",
    level: "A2",
    readingTime: 8,
    category: "Аудирование",
    author: "Мария Козлова",
    publishedAt: "2026-07-14",
    content:
      "Начинайте с коротких диалогов с субтитрами, затем слушайте без текста. Используйте shadowing: повторяйте за диктором с минимальной задержкой. Раз в неделю проверяйте себя тестом.",
  },
  {
    id: "a4",
    slug: "cefr-levels-explained",
    title: "Уровни CEFR A1–C2 простыми словами",
    description:
      "Что умеет студент на каждом уровне и как понять свой текущий уровень.",
    level: "A1",
    readingTime: 6,
    category: "Уровни",
    author: "Елена Волкова",
    publishedAt: "2026-07-05",
    content:
      "A1–A2 — базовое общение. B1–B2 — самостоятельное использование языка. C1–C2 — свободное и почти родное владение. Пройдите наш диагностический тест, чтобы выбрать программу.",
  },
  {
    id: "a5",
    slug: "vocabulary-with-context",
    title: "Запоминайте слова только в контексте",
    description:
      "Почему списки из 50 слов не работают и чем их заменить.",
    level: "B1",
    readingTime: 5,
    category: "Лексика",
    author: "Анна Смирнова",
    publishedAt: "2026-06-30",
    content:
      "Учите словосочетания: make a decision, take a break, heavy rain. Добавляйте пример предложения и ассоциацию. Повторяйте через интервалы: день, три дня, неделя.",
  },
  {
    id: "a6",
    slug: "english-for-interviews",
    title: "Английский для собеседований",
    description:
      "Структура ответов STAR и готовые фразы для IT и бизнеса.",
    level: "B2",
    readingTime: 11,
    category: "Карьера",
    author: "Игорь Петров",
    publishedAt: "2026-06-20",
    content:
      "Готовьте истории по схеме Situation–Task–Action–Result. Полезные фразы: In my previous role… One challenge I faced… As a result, we increased… Do you have any questions for me?",
  },
];

export function getLatestArticles(limit = 4): Article[] {
  return [...articles]
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
    .slice(0, limit);
}

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

export function getAllArticles(): Article[] {
  return articles;
}
