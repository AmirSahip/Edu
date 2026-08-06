import Link from "next/link";
import { Crown, CalendarClock, CreditCard, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  daysUntil,
  formatPriceKzt,
  formatRuDate,
  PREMIUM_MONTHLY_PRICE_KZT,
} from "@/features/subscription/lib/premium";

export function PremiumSubscriptionCard({
  subscription,
  expiresAt,
}: {
  subscription: "FREE" | "PREMIUM";
  expiresAt: string | null;
}) {
  if (subscription !== "PREMIUM") {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-teal-600" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Подписка FREE
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Перейдите на Premium: весь контент, без рекламы.
            </p>
          </div>
          <Button asChild>
            <Link href="/pricing">
              <Crown className="h-4 w-4" />
              Оформить Premium
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const expiresLabel = formatRuDate(expiresAt);
  const days = daysUntil(expiresAt);
  const nextChargeLabel = expiresLabel;

  return (
    <section className="overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-6 shadow-sm dark:border-teal-900 dark:from-teal-950/50 dark:via-slate-900 dark:to-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white">
            <Crown className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Подписка Premium
              </h2>
              <Badge>Активна</Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              Полный доступ ко всем материалам · без рекламы
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <InfoTile
          icon={<CalendarClock className="h-4 w-4 text-teal-600" />}
          label="Действует до"
          value={expiresLabel ?? "Не указано"}
          hint={
            days != null
              ? days > 0
                ? `осталось ${days} дн.`
                : days === 0
                  ? "истекает сегодня"
                  : "срок истёк"
              : "проверьте в поддержке"
          }
        />
        <InfoTile
          icon={<CreditCard className="h-4 w-4 text-teal-600" />}
          label="Следующее списание"
          value={nextChargeLabel ?? "—"}
          hint={
            nextChargeLabel
              ? `${formatPriceKzt(PREMIUM_MONTHLY_PRICE_KZT)} / месяц`
              : "Автопродление после подключения оплаты"
          }
        />
        <InfoTile
          icon={<Sparkles className="h-4 w-4 text-teal-600" />}
          label="Тариф"
          value={formatPriceKzt(PREMIUM_MONTHLY_PRICE_KZT)}
          hint="в месяц · ₸ тенге"
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Если Premium выдан администратором, дата окончания — дата завершения
        доступа. При оплаченной подписке в эту же дату продлится доступ и
        произойдёт списание (после подключения платёжного провайдера).
      </p>
    </section>
  );
}

function InfoTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-white/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}
