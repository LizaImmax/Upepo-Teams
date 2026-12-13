import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden } from "@/lib/api";
import { createCheckIn } from "@/lib/checkins";

type Ctx = { params: { id: string } };

const optionalText = z.string().trim().max(3000).optional().transform((v) => v || null);

const checkInSchema = z.object({
  week: z.coerce.number().int().min(1).max(52),
  accomplishments: z.string().trim().min(3, "share at least one thing you got done").max(3000),
  nextWeekGoals: z.string().trim().min(3, "add at least one goal for next week").max(3000),
  blockers: optionalText,
  healthStatus: z.enum(["green", "yellow", "red"]),
  mentorSupportNeeded: optionalText,
  teamDynamics: optionalText,
  personalReflection: optionalText,
});

// POST /api/teams/[id]/checkins - active members submit the weekly check-in
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const member = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId: params.id, userId: user.id } },
    select: { status: true },
  });
  if (member?.status !== "ACTIVE") throw forbidden("Only team members can submit check-ins");

  const d = await parseBody(req, checkInSchema);
  const checkIn = await createCheckIn(params.id, user.id, d);
  return NextResponse.json({ checkIn }, { status: 201 });
});
