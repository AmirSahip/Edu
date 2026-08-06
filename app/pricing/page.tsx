import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/seo";
import { getOptionalUser } from "@/features/auth/services/session";

export const metadata = buildMetadata({
  title: "Подписка Premium",
  description: "FREE и PREMIUM тарифы English Hub: полный доступ, без рекламы, AI.",
  path: "/pricing",
});

export default async function PricingPage() {
  const user = await getOptionalUser();
  const isPremium = user?.subscription === "PREMIUM";

  return (
    <div className="mx-auto max-w-4xl">
      <JsonLd
        data={faqJsonLd([
          {
            question: "Чем Premium отличается от Free?",
            answer:
              "Premium открывает все уроки, убирает рекламу и даёт доступ к AI и скачиванию материалов.",
          },
          {
            question: "Можно ли отменить подписку?",
            answer:
              "Да. После подключения платёжного провайдера отмена доступна в один клик.",
          },
        ])}
      />
      <h1 className="text-center text-3xl font-bold text-slate-900 dark:text-white">
        {isPremium ? "У вас уже Premium" : "Выберите формат обучения"}
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-slate-500">
        {isPremium
          ? "Управление подпиской — в личном кабинете. Ниже тарифы для справки."
          : "FREE — старт без оплаты. PREMIUM — весь контент без рекламы."}
      </p>

      {isPremium ? (
        <div className="mt-6 flex justify-center">
          <Button asChild>
            <Link href="/dashboard">Открыть кабинет</Link>
          </Button>
        </div>
      ) : null}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <PlanCard
          title="FREE"
          price="0 ₸"
          features={[
            "Реклама",
            "Часть уроков",
            "Часть тестов",
            "Часть упражнений",
            "Базовый прогресс и streak",
          ]}
          cta={user && !isPremium ? "Текущий план" : user ? "Базовый" : "Начать бесплатно"}
          href={user ? "/dashboard" : "/register"}
        />
        <PlanCard
          title="PREMIUM"
          price="990 ₸/мес"
          highlighted
          features={[
            "Весь контент",
            "Без рекламы",
            "AI-помощник (скоро)",
            "Скачивание материалов",
            "Приоритетные обновления",
          ]}
          cta={isPremium ? "Ваш план · в кабинете" : "Оформить Premium"}
          href={isPremium ? "/dashboard" : "/api/checkout?plan=PREMIUM_MONTHLY"}
        />
      </div>
    </div>
  );
}

function PlanCard({
  title,
  price,
  features,
  cta,
  href,
  highlighted,
}: {
  title: string;
  price: string;
  features: string[];
  cta: string;
  href: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={
        highlighted
          ? "rounded-3xl border border-teal-300 bg-gradient-to-b from-teal-50 to-white p-6 shadow-lg dark:border-teal-800 dark:from-teal-950/40 dark:to-slate-900"
          : "rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      }
    >
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-3xl font-bold text-teal-700 dark:text-teal-400">
        {price}
      </p>
      <ul className="mt-6 space-y-2">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Check className="h-4 w-4 text-teal-600" />
            {f}
          </li>
        ))}
      </ul>
      <Button asChild className="mt-8 w-full" variant={highlighted ? "default" : "outline"}>
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
