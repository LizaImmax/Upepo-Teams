import { PrismaClient } from "@prisma/client";

/**
 * One Prisma client for the whole app.
 *
 * On Node (local dev, Vercel) it's a normal long-lived client.
 * On Cloudflare Workers, connections can't be shared between requests, so each
 * request gets its own client that talks to Postgres through Hyperdrive (which
 * does the pooling). The exported `prisma` picks the right one on every use.
 */
const log: ("query" | "error" | "warn")[] = process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"];

const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
function nodeClient() {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = new PrismaClient({ log });
  return globalForPrisma.prisma;
}

type CfEnv = { HYPERDRIVE?: { connectionString: string }; DATABASE_URL?: string };
const perRequest = new WeakMap<object, PrismaClient>();

function workersClient(): PrismaClient {
  // Loaded only on Workers, so Node builds never touch these modules.
  const { getCloudflareContext } = require("@opennextjs/cloudflare") as typeof import("@opennextjs/cloudflare");
  const { PrismaPg } = require("@prisma/adapter-pg") as typeof import("@prisma/adapter-pg");
  const { env, ctx } = getCloudflareContext() as unknown as { env: CfEnv; ctx: object };
  let client = perRequest.get(ctx);
  if (!client) {
    const connectionString = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;
    if (!connectionString) throw new Error("No database: bind HYPERDRIVE or set DATABASE_URL");
    client = new PrismaClient({ adapter: new PrismaPg({ connectionString, maxUses: 1 }), log });
    perRequest.set(ctx, client);
  }
  return client;
}

const current = (): PrismaClient => (onWorkers ? workersClient() : nodeClient());

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = current();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
