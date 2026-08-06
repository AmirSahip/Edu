/** Product/billing constants for Premium subscription. */

export const PREMIUM_MONTHLY_PRICE_KZT = 990;
export const PREMIUM_YEARLY_PRICE_KZT = 9900;

export function formatPriceKzt(amount: number) {
  return `${amount.toLocaleString("ru-RU")} ₸`;
}

export function formatRuDate(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function daysUntil(iso: string | null | undefined) {
  if (!iso) return null;
  const end = new Date(iso).getTime();
  if (Number.isNaN(end)) return null;
  const diff = Math.ceil((end - Date.now()) / 86400000);
  return diff;
}
