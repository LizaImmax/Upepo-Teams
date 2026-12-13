import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, ApiError } from "@/lib/api";
import { notify } from "@/lib/notify";

type Ctx = { params: { id: string } };

const applySchema = z.object({
  proposedRole: z.string().trim().min(2).max(60),
  message: z.string().trim().min(10, "tell the team a little about yourself").max(2000),
});

// POST /api/teams/[id]/join - apply to join a team (lead approves from the members page)
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { proposedRole, message } = await parseBody(req, applySchema);

  const team = await prisma.team.findUnique({
    where: { id: params.id },
    select: { id: true, status: true, maxMembers: true, _count: { select: { members: { where: { status: "ACTIVE" } } } } },
  });
  if (!team) throw notFound("Team");
  if (team.status === "COMPLETED" || team.status === "ARCHIVED") throw new ApiError(409, "This team is no longer recruiting");
  if (team._count.members >= team.maxMembers) throw new ApiError(409, "This team is full");

  const membership = await prisma.teamMember.findUnique({ where: { teamId_userId: { teamId: team.id, userId: user.id } } });
  if (membership?.status === "ACTIVE") throw new ApiError(409, "You're already on this team");

  const pending = await prisma.teamApplication.findFirst({ where: { teamId: team.id, userId: user.id, status: "pending" } });
  if (pending) throw new ApiError(409, "You've already applied. The team lead will review it soon.");

  const application = await prisma.teamApplication.create({
    data: { teamId: team.id, userId: user.id, proposedRole, message },
  });
  const leads = await prisma.teamMember.findMany({
    where: { teamId: team.id, status: "ACTIVE", role: { contains: "lead", mode: "insensitive" } },
    select: { userId: true },
  });
  const full = await prisma.team.findUnique({ where: { id: team.id }, select: { name: true, creatorId: true } });
  await notify([full!.creatorId, ...leads.map((l) => l.userId)], {
    kind: "application",
    title: `${user.name ?? "Someone"} wants to join ${full!.name} as ${proposedRole}`,
    url: `/teams/${team.id}/members`,
  });
  return NextResponse.json({ application }, { status: 201 });
});
