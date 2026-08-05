import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import {
  getPublicUser,
  touchDailyActivity,
  verifyUser,
} from "@/features/auth/services/user.service";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const user = await verifyUser(parsed.data.email, parsed.data.password);
        if (!user) return null;
        await touchDailyActivity(user.id);
        const pub = getPublicUser(user);
        return {
          id: pub.id,
          email: pub.email,
          name: pub.name,
          image: pub.image,
          role: pub.role,
          subscription: pub.subscription,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = (user as { role?: string }).role ?? "USER";
        token.subscription =
          (user as { subscription?: string }).subscription ?? "FREE";
      }
      if (trigger === "update" && session) {
        token.name = session.name ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
        session.user.subscription =
          (token.subscription as "FREE" | "PREMIUM") ?? "FREE";
      }
      return session;
    },
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
});
