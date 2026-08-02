import { Sidebar } from "@/components/sidebar/sidebar";
import { Header } from "@/components/layout/header";
import { AdSidebar } from "@/components/ads/ad-sidebar";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-50 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <div className="mx-auto flex w-full max-w-[1400px] gap-8 px-4 py-6 sm:px-6 xl:px-8">
          <main className="min-w-0 flex-1">{children}</main>
          <AdSidebar />
        </div>
      </div>
    </div>
  );
}
