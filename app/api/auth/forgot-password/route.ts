import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, tooManyRequests, ApiError } from "@/lib/api";
import { LIMITS, clientIp, hit } from "@/lib/ratelimit";
import { emailEnabled } from "@/lib/email";
import { sendPasswordReset } from "@/lib/account-emails";

export const dynamic = "force-dynamic";
const schema = z.object({ email: z.string().trim().toLowerCase().email("must be a valid email") });

// POST /api/auth/forgot-password - always answers the same way, so it can't be used to find accounts
export const POST = handler(async (req: Request) => {
  if (!emailEnabled()) throw new ApiError(503, "Password reset by email isn't available yet. Please email support.");
  const ip = clientIp(req.headers);
  const byIp = hit(`forgot-ip:${ip}`, LIMITS.signupPerIp);
  if (!byIp.ok) throw tooManyRequests(byIp.retryAfter);
  const { email } = await parseBody(req, schema);
  const byEmail = hit(`forgot-email:${email}`, { limit: 3, windowMs: 60 * 60_000 });
  if (byEmail.ok) {
    const user = await prisma.user.findUnique({ where: { email }, select: { name: true, password: true, deletedAt: true } });
    if (user?.password && !user.deletedAt) await sendPasswordReset(email, user.name);
  }
  return NextResponse.json({ ok: true, message: "If that email has an account, we've sent a reset link." });
});
