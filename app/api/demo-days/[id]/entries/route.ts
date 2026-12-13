import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, badRequest, notFound } from "@/lib/api";
import { assertTeamManager } from "@/lib/permissions";

type Ctx = { params: { id: string } };
const url = z.string().trim().url("must be a valid URL").max(500).nullish().or(z.literal("").transform(() => null));

const schema = z.object({
  teamId: z.string().min(1),
  summary: z.string().trim().min(20, "describe what you built in a sentence or two").max(1500),
  demoUrl: url,
  videoUrl: url,
});

// POST /api/demo-days/[id]/entries - a team lead puts the team on the demo day
// line-up (posting again updates the entry)
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const d = await parseBody(req, schema);
  const day = await prisma.demoDay.findUnique({ where: { id: params.id }, select: { startsAt: true } });
  if (!day) throw notFound("Demo day");
  if (day.startsAt.getTime() < Date.now()) throw badRequest("This demo day has already happened");
  await assertTeamManager(d.teamId, user);
  const team = await prisma.team.findUnique({ where: { id: d.teamId }, select: { status: true } });
  if (team?.status !== "ACTIVE" && team?.status !== "COMPLETED") throw badRequest("Only active or completed teams can present");

  const data = { summary: d.summary, demoUrl: d.demoUrl ?? null, videoUrl: d.videoUrl ?? null };
  const entry = await prisma.demoDayEntry.upsert({
    where: { demoDayId_teamId: { demoDayId: params.id, teamId: d.teamId } },
    create: { demoDayId: params.id, teamId: d.teamId, ...data },
    update: data,
  });
  return NextResponse.json({ entry }, { status: 201 });
});

// DELETE /api/demo-days/[id]/entries?teamId=… - withdraw from the line-up
export const DELETE = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const teamId = new URL(req.url).searchParams.get("teamId");
  if (!teamId) throw badRequest("teamId is required");
  await assertTeamManager(teamId, user);
  await prisma.demoDayEntry.delete({ where: { demoDayId_teamId: { demoDayId: params.id, teamId } } });
  return NextResponse.json({ ok: true });
});
