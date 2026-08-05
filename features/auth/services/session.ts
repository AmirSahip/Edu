import { auth } from "@/features/auth/server/auth";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user;
}

export async function getOptionalUser() {
  const session = await auth();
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
