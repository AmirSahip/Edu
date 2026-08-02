import type { Lesson } from "@/types";

export const lessons: Lesson[] = [
  {
    id: "1",
    slug: "present-simple-basics",
    title: "Present Simple: основы",
    description:
      "Как образовывать утверждения, вопросы и отрицания в Present Simple.",
    level: "A1",
    readingTime: 8,
    section: "grammar",
    popular: true,
    publishedAt: "2026-06-12",
    content:
      "Present Simple используется для регулярных действий, фактов и привычек. Утверждение: I work / She works. Вопрос: Do you work? / Does she work? Отрицание: I don't work / She doesn't work.",
  },
  {
    id: "2",
    slug: "past-simple-irregular",
    title: "Past Simple и неправильные глаголы",
    description:
      "Таблица частотных неправильных глаголов и правила употребления.",
    level: "A2",
    readingTime: 12,
    section: "tenses",
    popular: true,
    publishedAt: "2026-06-18",
    content:
      "В Past Simple правильные глаголы получают окончание -ed, а неправильные меняют форму: go → went, see → saw, take → took. Вопрос и отрицание строятся с did.",
  },
  {
    id: "3",
    slug: "articles-a-an-the",
    title: "Артикли a, an и the",
    description:
      "Когда ставить неопределённый и определённый артикль — с понятными примерами.",
    level: "A2",
    readingTime: 10,
    section: "grammar",
    popular: true,
    publishedAt: "2026-06-22",
    content:
      "A/an — для чего-то впервые упомянутого или одного из многих. The — когда объект уже известен или единственный в контексте. Иногда артикль не нужен: I like music.",
  },
  {
    id: "4",
    slug: "phonetic-alphabet",
    title: "Международный фонетический алфавит",
    description:
      "IPA-символы английского языка и как читать транскрипцию в словарях.",
    level: "B1",
    readingTime: 15,
    section: "phonetics",
    popular: true,
    publishedAt: "2026-07-01",
    content:
      "IPA помогает понять, как произносится слово независимо от орфографии. Например, /θɪŋk/ — think, /ðɪs/ — this. Уделяйте внимание долгим и кратким гласным.",
  },
  {
    id: "5",
    slug: "travel-vocabulary",
    title: "Лексика для путешествий",
    description:
      "50 полезных слов и фраз для аэропорта, отеля и городских прогулок.",
    level: "A2",
    readingTime: 9,
    section: "vocabulary",
    popular: true,
    publishedAt: "2026-07-08",
    content:
      "Ключевые слова: boarding pass, check-in, luggage, reservation, reception, landmark, subway. Фразы: Where is gate B12? I'd like a double room, please.",
  },
  {
    id: "6",
    slug: "listening-daily-dialogues",
    title: "Диалоги из повседневной жизни",
    description:
      "Короткие аудиосцены в кафе, магазине и на работе с разбором фраз.",
    level: "B1",
    readingTime: 11,
    section: "listening",
    popular: true,
    publishedAt: "2026-07-15",
    content:
      "Слушайте диалоги целиком, затем по предложениям. Отмечайте связующие слова: well, actually, by the way. Повторяйте реплики вслух для тренировки ритма.",
  },
  {
    id: "7",
    slug: "conditionals-zero-first",
    title: "Условные предложения Zero и First",
    description:
      "Разница между общими истинами и реальными будущими условиями.",
    level: "B1",
    readingTime: 10,
    section: "grammar",
    publishedAt: "2026-07-20",
    content:
      "Zero Conditional: If you heat water, it boils. First Conditional: If it rains, we will stay home. Не путайте will в обеих частях предложения.",
  },
  {
    id: "8",
    slug: "business-phrases",
    title: "Фразы для делового общения",
    description:
      "Вежливые формулировки для писем, созвонов и встреч.",
    level: "B2",
    readingTime: 13,
    section: "phrases",
    publishedAt: "2026-07-25",
    content:
      "Полезные клише: Looking forward to your reply. Could we reschedule? Just to follow up on… Let me clarify that point. Thanks for your time.",
  },
];

export function getPopularLessons(): Lesson[] {
  return lessons.filter((lesson) => lesson.popular);
}

export function getLessonsBySection(section: string): Lesson[] {
  return lessons.filter((lesson) => lesson.section === section);
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.slug === slug);
}

export function getAllLessons(): Lesson[] {
  return lessons;
}
