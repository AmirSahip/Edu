import { cache } from "react";
import { auth } from "@/features/auth/server/auth";

/** Dedupes auth() within a single RSC request (layout + header + page). */
export const getSession = cache(async () => auth());

export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user;
}

export async function getOptionalUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

export function canAccessPremium(
  subscription: "FREE" | "PREMIUM" | undefined,
  isPremiumContent: boolean
) {
  if (!isPremiumContent) return true;
  return subscription === "PREMIUM";
}
