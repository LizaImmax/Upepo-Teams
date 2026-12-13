import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden } from "@/lib/api";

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

  const checkIn = await prisma.$transaction(async (tx) => {
    const c = await tx.teamCheckIn.create({
      data: {
        teamId: params.id,
        authorId: user.id,
        week: d.week,
        accomplished: d.accomplishments,
        nextGoals: d.nextWeekGoals,
        blockers: d.blockers,
        healthStatus: d.healthStatus,
        mentorSupport: d.mentorSupportNeeded,
        teamDynamics: d.teamDynamics,
      },
    });
    // The private reflection is stored per user, not on the shared team check-in.
    if (d.personalReflection) {
      await tx.reflection.create({
        data: { userId: user.id, week: d.week, learnings: d.personalReflection, accomplishments: d.accomplishments },
      });
    }
    return c;
  });

  return NextResponse.json({ checkIn }, { status: 201 });
});
