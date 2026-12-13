import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, notFound, forbidden } from "@/lib/api";
import { assertTeamManager } from "@/lib/permissions";

type Ctx = { params: { id: string; userId: string } };

// DELETE /api/teams/[id]/members/[userId] - lead removes a member, or a member leaves
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { creatorId: true } });
  if (!team) throw notFound("Team");

  if (params.userId !== user.id) await assertTeamManager(params.id, user);
  if (params.userId === team.creatorId) throw forbidden("The team creator can't be removed. Delete the team instead.");

  await prisma.teamMember.update({
    where: { teamId_userId: { teamId: params.id, userId: params.userId } },
    data: { status: "LEFT", leftAt: new Date() },
  });
  return NextResponse.json({ message: "Member removed" });
});
