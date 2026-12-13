import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden, notFound, badRequest } from "@/lib/api";
import { teamInsider } from "@/lib/activity";
import { notify } from "@/lib/notify";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

const schema = z.object({
  toUserId: z.string().min(1),
  strengths: z.string().trim().min(10, "say a little more (at least 10 characters)").max(2000),
  growthAreas: z.string().trim().max(2000).optional().nullable(),
  examples: z.string().trim().max(2000).optional().nullable(),
  isAnonymous: z.boolean().default(false),
});

// POST /api/teams/[id]/feedback - a teammate or the team's mentor gives feedback to a member.
// One piece of feedback per person per teammate per team; sending again updates it.
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { id: true, name: true, status: true } });
  if (!team) throw notFound("Team");
  if (team.status !== "ACTIVE" && team.status !== "COMPLETED") throw badRequest("Feedback opens once the team is active");
  const who = await teamInsider(team.id, user);
  if (!who.member && !who.mentor) throw forbidden("Only teammates and the team's mentors can give feedback");

  const data = await parseBody(req, schema);
  if (data.toUserId === user.id) throw badRequest("Use your reflections for feedback on yourself");
  const to = await prisma.teamMember.findUnique({ where: { teamId_userId: { teamId: team.id, userId: data.toUserId } }, select: { status: true } });
  if (to?.status !== "ACTIVE" && to?.status !== "COMPLETED") throw badRequest("You can only give feedback to members of this team");

  const type = who.mentor ? "mentor" : "peer";
  const fields = {
    strengths: data.strengths,
    growthAreas: data.growthAreas || null,
    examples: data.examples || null,
    // Mentor feedback is always signed.
    isAnonymous: type === "peer" ? data.isAnonymous : false,
    type,
  };
  const existing = await prisma.feedback.findUnique({ where: { teamId_fromUserId_toUserId: { teamId: team.id, fromUserId: user.id, toUserId: data.toUserId } } });
  const feedback = existing
    ? await prisma.feedback.update({ where: { id: existing.id }, data: fields })
    : await prisma.feedback.create({ data: { ...fields, teamId: team.id, fromUserId: user.id, toUserId: data.toUserId } });

  if (!existing) {
    await notify(data.toUserId, {
      kind: "feedback",
      title: fields.isAnonymous ? `A teammate on ${team.name} gave you feedback` : `${user.name ?? "Someone"} gave you feedback on ${team.name}`,
      url: "/feedback",
    });
  }
  return NextResponse.json({ feedback: { id: feedback.id, type } }, { status: existing ? 200 : 201 });
});

// GET /api/teams/[id]/feedback - feedback I have given on this team (to prefill the form)
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const given = await prisma.feedback.findMany({
    where: { teamId: params.id, fromUserId: user.id },
    select: { toUserId: true, strengths: true, growthAreas: true, examples: true, isAnonymous: true },
  });
  return NextResponse.json({ given });
});
