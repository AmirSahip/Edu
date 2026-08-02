import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-teal-200/60 bg-gradient-to-br from-teal-600 via-teal-500 to-cyan-500 px-6 py-12 text-white shadow-xl shadow-teal-600/20 sm:px-10 sm:py-16 dark:border-teal-800 dark:from-teal-900 dark:via-teal-800 dark:to-cyan-900 dark:shadow-none">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
      <div className="relative max-w-2xl">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5" />
          Бесплатный образовательный портал
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Изучайте английский бесплатно
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-teal-50 sm:text-lg">
          Грамматика, лексика, фонетика, аудирование и тесты — структурированные
          материалы для уровней A1–C2 в одном месте.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bg-white text-teal-700 hover:bg-teal-50 hover:text-teal-800"
          >
            <Link href="/levels">
              Начать обучение
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <Link href="/tests">Пройти тест уровня</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
