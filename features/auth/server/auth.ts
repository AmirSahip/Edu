import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import {
  findUserById,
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
        token.sub = user.id!;
        token.id = user.id!;
        token.role = (user as { role?: string }).role ?? "USER";
        token.subscription =
          (user as { subscription?: string }).subscription ?? "FREE";
        token.refreshedAt = Date.now();
      }
      // Always keep id in sync with sub (JWT subject)
      if (!token.id && token.sub) {
        token.id = token.sub;
      }
      // Refresh subscription/role from DB so admin Premium grants apply without re-login
      const refreshedAt = (token.refreshedAt as number | undefined) ?? 0;
      if (token.sub && Date.now() - refreshedAt > 60_000) {
        try {
          const dbUser = await findUserById(token.sub as string);
          if (dbUser) {
            token.role = dbUser.role;
            token.subscription = dbUser.subscription;
          }
        } catch {
          /* keep JWT values if DB is unavailable */
        }
        token.refreshedAt = Date.now();
      }
      if (trigger === "update" && session) {
        token.name = session.name ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const id = (token.id as string | undefined) ?? token.sub ?? "";
        session.user.id = id;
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
