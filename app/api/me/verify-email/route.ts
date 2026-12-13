import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, ApiError, tooManyRequests } from "@/lib/api";
import { emailEnabled } from "@/lib/email";
import { sendEmailVerification } from "@/lib/account-emails";
import { hit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// POST /api/me/verify-email - resend the confirmation email
export const POST = handler(async () => {
  const user = await requireUser();
  if (!emailEnabled()) throw new ApiError(503, "Email isn't set up yet");
  const rate = hit(`verify:${user.id}`, { limit: 3, windowMs: 60 * 60_000 });
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);
  const me = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { email: true, name: true, emailVerified: true } });
  if (me.emailVerified) return NextResponse.json({ ok: true, alreadyVerified: true });
  await sendEmailVerification(me.email, me.name);
  return NextResponse.json({ ok: true });
});
