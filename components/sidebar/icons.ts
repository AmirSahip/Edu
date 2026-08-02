import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CaseSensitive,
  CircleHelp,
  Headphones,
  Home,
  Library,
  MessagesSquare,
  NotebookPen,
  Puzzle,
  ScrollText,
  Star,
  TrendingUp,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Home,
  BookOpen,
  CaseSensitive,
  Library,
  NotebookPen,
  MessagesSquare,
  Headphones,
  ScrollText,
  TrendingUp,
  Puzzle,
  CircleHelp,
  Star,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? BookOpen;
}
