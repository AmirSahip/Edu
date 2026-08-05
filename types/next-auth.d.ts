import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "ADMIN";
      subscription: "FREE" | "PREMIUM";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "USER" | "ADMIN";
    subscription?: "FREE" | "PREMIUM";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "USER" | "ADMIN";
    subscription?: "FREE" | "PREMIUM";
  }
}
