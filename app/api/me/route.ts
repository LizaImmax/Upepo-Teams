import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser } from "@/lib/api";
import { stringList } from "@/lib/validation";

const optionalUrl = z.string().trim().url("must be a valid URL").max(300).nullish().or(z.literal("").transform(() => null));
const optionalText = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: optionalText(120),
  bio: optionalText(2000),
  location: optionalText(80),
  timezone: optionalText(60),
  linkedIn: optionalUrl,
  github: optionalUrl,
  skills: stringList.optional(),
  interests: stringList.optional(),
  hoursPerWeek: z.coerce.number().int().min(0).max(80).nullish(),
  lookingForJob: z.boolean().optional(),
});

const select = {
  id: true, name: true, email: true, image: true, role: true, headline: true, bio: true, location: true, timezone: true,
  linkedIn: true, github: true, skills: true, interests: true, hoursPerWeek: true, lookingForJob: true,
} as const;

export const GET = handler(async () => {
  const user = await requireUser();
  return NextResponse.json({ user: await prisma.user.findUnique({ where: { id: user.id }, select }) });
});

export const PUT = handler(async (req: Request) => {
  const user = await requireUser();
  const data = await parseBody(req, profileSchema);
  const updated = await prisma.user.update({ where: { id: user.id }, data, select });
  return NextResponse.json({ user: updated });
});
