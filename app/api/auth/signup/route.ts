import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { handler, parseBody, ApiError } from "@/lib/api";

const signupSchema = z.object({
  name: z.string().trim().min(2, "must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("must be a valid email"),
  password: z.string().min(8, "must be at least 8 characters").max(200),
});

export const POST = handler(async (req: Request) => {
  const { name, email, password } = await parseBody(req, signupSchema);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) },
    select: { id: true, name: true, email: true },
  });

  return NextResponse.json({ message: "Account created", user }, { status: 201 });
});
