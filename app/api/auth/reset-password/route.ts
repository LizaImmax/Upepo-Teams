import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, ApiError, tooManyRequests } from "@/lib/api";
import { consumeToken } from "@/lib/tokens";
import { clientIp, hit, reset } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";
const schema = z.object({
  token: z.string().min(10).max(200),
  password: z.string().min(8, "must be at least 8 characters").max(200),
});

// POST /api/auth/reset-password - set a new password with a link from the reset email
export const POST = handler(async (req: Request) => {
  const rate = hit(`reset-ip:${clientIp(req.headers)}`, { limit: 10, windowMs: 15 * 60_000 });
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);
  const { token, password } = await parseBody(req, schema);
  const email = await consumeToken("reset", token);
  if (!email) throw new ApiError(400, "This reset link is invalid or has expired. Ask for a new one.");
  await prisma.user.update({
    where: { email },
    // Clicking the link proves they own the address.
    data: { password: await bcrypt.hash(password, 10), emailVerified: new Date() },
  });
  reset(`signin-email:${email}`);
  return NextResponse.json({ ok: true });
});
