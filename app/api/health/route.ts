import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Uptime check (task 175). Returns 200 when the app and database respond,
 * 503 otherwise. Point an uptime monitor at /api/health.
 */
export async function GET() {
  const started = Date.now();
  let database = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    database = "unreachable";
    // Shows in the host's logs (Vercel: Logs; Cloudflare: Observability), never in the response.
    console.error("health: database check failed:", err instanceof Error ? err.message : err);
  }
  const healthy = database === "ok";
  return NextResponse.json(
    { status: healthy ? "ok" : "degraded", database, ms: Date.now() - started, time: new Date().toISOString() },
    { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
