import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function datasourceUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) return undefined;
  // Serverless: one connection per instance; keep pool tiny with PgBouncer
  const sep = url.includes("?") ? "&" : "?";
  const extras: string[] = [];
  if (!url.includes("connection_limit=")) extras.push("connection_limit=1");
  if (!url.includes("pool_timeout=")) extras.push("pool_timeout=8");
  if (!url.includes("connect_timeout=")) extras.push("connect_timeout=8");
  if (!extras.length) return url;
  return `${url}${sep}${extras.join("&")}`;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: process.env.DATABASE_URL
      ? { db: { url: datasourceUrl()! } }
      : undefined,
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
