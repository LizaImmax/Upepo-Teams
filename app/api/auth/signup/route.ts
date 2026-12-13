import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { handler, parseBody, ApiError, tooManyRequests } from "@/lib/api";
import { LIMITS, clientIp, hit } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendEmailVerification } from "@/lib/account-emails";

const signupSchema = z.object({
  name: z.string().trim().min(2, "must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("must be a valid email"),
  password: z.string().min(8, "must be at least 8 characters").max(200),
  turnstileToken: z.string().max(4096).optional(),
});

export const POST = handler(async (req: Request) => {
  const ip = clientIp(req.headers);
  const rate = hit(`signup:${ip}`, LIMITS.signupPerIp);
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);

  const { name, email, password, turnstileToken } = await parseBody(req, signupSchema);
  if (!(await verifyTurnstile(turnstileToken, ip))) {
    throw new ApiError(400, "Please complete the check that you're not a robot");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) },
    select: { id: true, name: true, email: true },
  });

  await sendEmailVerification(user.email, user.name);
  return NextResponse.json({ message: "Account created", user }, { status: 201 });
});
