import type { NavItem } from "@/types";

export const navigation: NavItem[] = [
  {
    title: "Главная",
    href: "/",
    icon: "Home",
    description: "Обзор портала",
  },
  {
    title: "Грамматика",
    href: "/grammar",
    icon: "BookOpen",
    description: "Правила и конструкции",
  },
  {
    title: "Фонетика",
    href: "/phonetics",
    icon: "CaseSensitive",
    description: "Произношение и звуки",
  },
  {
    title: "Лексика",
    href: "/vocabulary",
    icon: "Library",
    description: "Словарный запас",
  },
  {
    title: "Словарь",
    href: "/dictionary",
    icon: "NotebookPen",
    description: "Слова и значения",
  },
  {
    title: "Разговорные фразы",
    href: "/phrases",
    icon: "MessagesSquare",
    description: "Живой английский",
  },
  {
    title: "Аудирование",
    href: "/listening",
    icon: "Headphones",
    description: "Понимание на слух",
  },
  {
    title: "Времена",
    href: "/tenses",
    icon: "ScrollText",
    description: "Все времена глагола",
  },
  {
    title: "Уровни A1–C2",
    href: "/levels",
    icon: "TrendingUp",
    description: "Программа по уровням",
  },
  {
    title: "Упражнения",
    href: "/exercises",
    icon: "Puzzle",
    description: "Практика навыков",
  },
  {
    title: "Тесты",
    href: "/tests",
    icon: "CircleHelp",
    description: "Проверка знаний",
  },
  {
    title: "Полезные статьи",
    href: "/articles",
    icon: "Star",
    description: "Советы и материалы",
  },
];
