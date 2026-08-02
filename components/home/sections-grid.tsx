import { sections } from "@/data/sections";
import { SectionCard } from "@/components/cards/section-card";

export function SectionsGrid() {
  return (
    <section className="mt-12" aria-labelledby="sections-heading">
      <div className="mb-6">
        <h2 id="sections-heading" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Разделы обучения
        </h2>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Выберите направление и начните с понятных уроков.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <SectionCard key={section.slug} section={section} />
        ))}
      </div>
    </section>
  );
}
