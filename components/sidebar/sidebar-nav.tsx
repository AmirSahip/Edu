"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CaseSensitive,
  CircleHelp,
  Crown,
  Headphones,
  Heart,
  Home,
  LayoutDashboard,
  Library,
  MessagesSquare,
  NotebookPen,
  Puzzle,
  ScrollText,
  Shield,
  Star,
  TrendingUp,
  Bookmark,
} from "lucide-react";
import { cn } from "@/lib/utils";

const learningNav = [
  { title: "Главная", href: "/", icon: Home },
  { title: "Кабинет", href: "/dashboard", icon: LayoutDashboard },
  { title: "Грамматика", href: "/grammar", icon: BookOpen },
  { title: "Фонетика", href: "/phonetics", icon: CaseSensitive },
  { title: "Лексика", href: "/vocabulary", icon: Library },
  { title: "Словарь", href: "/dictionary", icon: NotebookPen },
  { title: "Мой словарь", href: "/my-vocabulary", icon: Bookmark },
  { title: "Фразы", href: "/phrases", icon: MessagesSquare },
  { title: "Аудирование", href: "/listening", icon: Headphones },
  { title: "Времена", href: "/tenses", icon: ScrollText },
  { title: "Уровни A1–C2", href: "/levels", icon: TrendingUp },
  { title: "Упражнения", href: "/exercises", icon: Puzzle },
  { title: "Тесты", href: "/tests", icon: CircleHelp },
  { title: "Избранное", href: "/favorites", icon: Heart },
  { title: "Статьи", href: "/articles", icon: Star },
  { title: "Premium", href: "/pricing", icon: Crown },
];

export function SidebarNav({
  onNavigate,
  isAdmin,
  isPremium,
}: {
  onNavigate?: () => void;
  isAdmin?: boolean;
  isPremium?: boolean;
}) {
  const pathname = usePathname();
  let items = learningNav;
  if (isPremium) {
    items = items.filter((item) => item.href !== "/pricing");
  }
  if (isAdmin) {
    items = [...items, { title: "Админка", href: "/admin", icon: Shield }];
  }

  return (
    <nav aria-label="Основная навигация" className="flex flex-col gap-1 px-3 pb-6">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-teal-600 text-white shadow-sm shadow-teal-600/25"
                : "text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            )}
          >
            <Icon
              className={cn(
                "h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110",
                isActive
                  ? "text-white"
                  : "text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400"
              )}
            />
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
