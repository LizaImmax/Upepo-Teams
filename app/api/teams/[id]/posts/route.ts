import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden, notFound, tooManyRequests } from "@/lib/api";
import { teamActivity, teamInsider } from "@/lib/activity";
import { LIMITS, hit } from "@/lib/ratelimit";
import { notify } from "@/lib/notify";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

// GET /api/teams/[id]/posts - the team's activity feed (members, mentors, admins)
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  if (!(await teamInsider(params.id, user)).allowed) throw forbidden("Only the team and its mentors can see its activity");
  return NextResponse.json({ items: await teamActivity(params.id) });
});

const schema = z.object({ body: z.string().trim().min(1, "can't be empty").max(1000) });

// POST /api/teams/[id]/posts - post a short update to the team
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { id: true, name: true, status: true } });
  if (!team) throw notFound("Team");
  const who = await teamInsider(team.id, user);
  if (!who.allowed) throw forbidden("Only the team and its mentors can post here");
  if (team.status === "ARCHIVED") throw forbidden("This team is archived");
  const rate = hit(`post:${user.id}`, LIMITS.writePerUser);
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);

  const { body } = await parseBody(req, schema);
  const post = await prisma.teamPost.create({ data: { teamId: team.id, authorId: user.id, body } });

  // Mentor updates are worth a notification; member chatter isn't.
  if (who.mentor) {
    const members = await prisma.teamMember.findMany({ where: { teamId: team.id, status: "ACTIVE" }, select: { userId: true } });
    await notify(members.map((m) => m.userId), { kind: "team", title: `${user.name ?? "Your mentor"} posted in ${team.name}`, body: body.slice(0, 200), url: `/teams/${team.id}#activity` });
  }
  return NextResponse.json({ post }, { status: 201 });
});
