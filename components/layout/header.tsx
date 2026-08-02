import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";
import { MobileSidebar } from "@/components/sidebar/mobile-sidebar";
import { SearchBar } from "@/components/layout/search-bar";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <MobileSidebar />
        <Link
          href="/"
          className="truncate text-sm font-bold text-slate-900 lg:hidden dark:text-white"
        >
          {SITE_NAME}
        </Link>
        <div className="mx-auto w-full max-w-xl flex-1">
          <SearchBar />
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
