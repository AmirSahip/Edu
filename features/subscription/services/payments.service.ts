/**
 * Payments abstraction — ready for Stripe / CloudPayments / Kaspi Pay.
 */

export type PaymentProvider = "stripe" | "cloudpayments" | "kaspi";

export interface CheckoutSessionInput {
  userId: string;
  plan: "PREMIUM_MONTHLY" | "PREMIUM_YEARLY";
  successUrl: string;
  cancelUrl: string;
}

export async function createCheckoutSession(
  provider: PaymentProvider,
  input: CheckoutSessionInput
) {
  // Placeholder: return a mock URL until a provider is configured.
  void provider;
  return {
    url: `/pricing?checkout=mock&plan=${input.plan}&user=${input.userId}`,
    provider,
  };
}

export async function handlePaymentWebhook(
  provider: PaymentProvider,
  payload: unknown
) {
  void provider;
  void payload;
  return { received: true };
}
