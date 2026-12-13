import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, ApiError } from "@/lib/api";
import { memberAddSchema } from "@/lib/validation";
import { assertTeamManager } from "@/lib/permissions";

type Ctx = { params: { id: string } };

// GET /api/teams/[id]/members
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { id: true, creatorId: true, maxMembers: true } });
  if (!team) throw notFound("Team");

  const members = await prisma.teamMember.findMany({
    where: { teamId: params.id, status: { in: ["ACTIVE", "PENDING"] } },
    include: { user: { select: { id: true, name: true, email: true, image: true } } },
    orderBy: { joinedAt: "asc" },
  });
  return NextResponse.json({ members, creatorId: team.creatorId, maxMembers: team.maxMembers });
});

// POST /api/teams/[id]/members - lead adds an existing user by email
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await assertTeamManager(params.id, user);
  const { email, role } = await parseBody(req, memberAddSchema);

  const invitee = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!invitee) throw new ApiError(404, "No Upepo Teams account uses that email. Ask them to sign up first.");

  const activeCount = await prisma.teamMember.count({ where: { teamId: team.id, status: "ACTIVE" } });
  if (activeCount >= team.maxMembers) throw new ApiError(409, "This team is full");

  const existing = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId: team.id, userId: invitee.id } },
  });
  if (existing?.status === "ACTIVE") throw new ApiError(409, "That person is already on the team");

  // Re-activates a member who previously left.
  const member = await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: invitee.id } },
    create: { teamId: team.id, userId: invitee.id, role, status: "ACTIVE" },
    update: { role, status: "ACTIVE", leftAt: null },
    include: { user: { select: { id: true, name: true, email: true, image: true } } },
  });

  return NextResponse.json({ member }, { status: 201 });
});
