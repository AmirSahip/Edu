import { NextResponse } from "next/server";
import { auth } from "@/features/auth/server/auth";
import { createCheckoutSession } from "@/features/subscription/services/payments.service";
import { SITE_URL } from "@/lib/constants";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const { searchParams } = new URL(request.url);
  const plan =
    searchParams.get("plan") === "PREMIUM_YEARLY"
      ? "PREMIUM_YEARLY"
      : "PREMIUM_MONTHLY";

  const checkout = await createCheckoutSession("stripe", {
    userId: session.user.id,
    plan,
    successUrl: `${SITE_URL}/dashboard?upgraded=1`,
    cancelUrl: `${SITE_URL}/pricing`,
  });

  return NextResponse.redirect(new URL(checkout.url, request.url));
}
