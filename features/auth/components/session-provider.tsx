"use client";

import { SessionProvider } from "next-auth/react";

/** Avoid aggressive session polling that adds /api/auth/session noise & lag. */
export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
      {children}
    </SessionProvider>
  );
}
