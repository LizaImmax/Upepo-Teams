import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden } from "@/lib/api";
import { availabilitySchema } from "@/lib/availability";

export const dynamic = "force-dynamic";

const schema = z.object({
  availability: availabilitySchema.nullable(),
  maxMentees: z.number().int().min(0).max(100).nullable(),
});

// PUT /api/me/availability - mentors set weekly availability and how many mentees they take
export const PUT = handler(async (req: Request) => {
  const user = await requireUser();
  if (user.role !== "MENTOR" && user.role !== "ADMIN") throw forbidden("Only mentors set availability");
  const { availability, maxMentees } = await parseBody(req, schema);
  const saved = await prisma.user.update({
    where: { id: user.id },
    data: {
      availability: availability && availability.windows.length > 0 ? availability : Prisma.DbNull,
      maxMentees,
    },
    select: { availability: true, maxMentees: true },
  });
  return NextResponse.json(saved);
});
