import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { SITE_NAME } from "@/lib/constants";
import { SidebarNav } from "@/components/sidebar/sidebar-nav";

export function Sidebar({
  isAdmin,
  isPremium,
}: {
  isAdmin?: boolean;
  isPremium?: boolean;
}) {
  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5 dark:border-slate-800">
        <Link href="/" className="flex items-center gap-3 transition hover:opacity-90">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-md shadow-teal-500/30">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              {SITE_NAME}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Learn English Free
            </p>
          </div>
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto pt-4">
        <SidebarNav isAdmin={isAdmin} isPremium={isPremium} />
      </div>
    </aside>
  );
}
