import Link from "next/link";
import type { Session } from "next-auth";
import { MobileSidebar } from "@/components/sidebar/mobile-sidebar";
import { SearchBar } from "@/components/layout/search-bar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logoutAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { SITE_NAME } from "@/lib/constants";

export function Header({ session }: { session: Session | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <MobileSidebar
          isAdmin={session?.user?.role === "ADMIN"}
          isPremium={session?.user?.subscription === "PREMIUM"}
        />
        <Link
          href="/"
          className="truncate text-sm font-bold text-slate-900 lg:hidden dark:text-white"
        >
          {SITE_NAME}
        </Link>
        <div className="mx-auto w-full max-w-xl flex-1">
          <SearchBar />
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          {session?.user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/dashboard">{session.user.name ?? "Кабинет"}</Link>
              </Button>
              <form action={logoutAction}>
                <Button type="submit" variant="outline" size="sm">
                  Выйти
                </Button>
              </form>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Вход</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register">Регистрация</Link>
              </Button>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
