import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, forbidden } from "@/lib/api";
import { teamUpdateSchema } from "@/lib/validation";
import { assertTeamManager } from "@/lib/permissions";

type Ctx = { params: { id: string } };

// GET /api/teams/[id]
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const team = await prisma.team.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true, image: true } },
      project: true,
      members: {
        where: { status: { in: ["ACTIVE", "PENDING"] } },
        include: { user: { select: { id: true, name: true, image: true, skills: true } } },
        orderBy: { joinedAt: "asc" },
      },
      checkIns: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });
  if (!team) throw notFound("Team");
  return NextResponse.json({ team });
});

// PUT /api/teams/[id] - team leads only
export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  await assertTeamManager(params.id, user);
  const data = await parseBody(req, teamUpdateSchema);

  if (data.maxMembers !== undefined) {
    const active = await prisma.teamMember.count({ where: { teamId: params.id, status: "ACTIVE" } });
    if (data.maxMembers < active) {
      throw forbidden(`The team already has ${active} members; max size can't be lower than that`);
    }
  }

  const team = await prisma.team.update({ where: { id: params.id }, data });
  return NextResponse.json({ team });
});

// DELETE /api/teams/[id] - creator or admin only
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { creatorId: true } });
  if (!team) throw notFound("Team");
  if (team.creatorId !== user.id && user.role !== "ADMIN") throw forbidden("Only the team creator can delete it");

  await prisma.team.delete({ where: { id: params.id } });
  return NextResponse.json({ message: "Team deleted" });
});
