import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, ApiError } from "@/lib/api";
import { assertTeamManager } from "@/lib/permissions";
import { notify } from "@/lib/notify";

type Ctx = { params: { id: string; applicationId: string } };

const decisionSchema = z.object({ status: z.enum(["accepted", "rejected"]) });

// PATCH /api/teams/[id]/applications/[applicationId] - lead accepts or rejects
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await assertTeamManager(params.id, user);
  const { status } = await parseBody(req, decisionSchema);

  const application = await prisma.teamApplication.findFirst({
    where: { id: params.applicationId, teamId: team.id },
  });
  if (!application) throw notFound("Application");
  if (application.status !== "pending") throw new ApiError(409, `Application was already ${application.status}`);

  if (status === "accepted") {
    await prisma.$transaction(async (tx) => {
      const active = await tx.teamMember.count({ where: { teamId: team.id, status: "ACTIVE" } });
      if (active >= team.maxMembers) throw new ApiError(409, "This team is full");
      await tx.teamMember.upsert({
        where: { teamId_userId: { teamId: team.id, userId: application.userId } },
        create: { teamId: team.id, userId: application.userId, role: application.proposedRole, status: "ACTIVE" },
        update: { role: application.proposedRole, status: "ACTIVE", leftAt: null },
      });
      await tx.teamApplication.update({ where: { id: application.id }, data: { status } });
    });
  } else {
    await prisma.teamApplication.update({ where: { id: application.id }, data: { status } });
  }

  const t = await prisma.team.findUnique({ where: { id: team.id }, select: { name: true } });
  await notify(application.userId, {
    kind: "application",
    title: status === "accepted" ? `You're in! Welcome to ${t?.name ?? "the team"}` : `Your application to ${t?.name ?? "the team"} wasn't accepted this time`,
    body: status === "accepted" ? "Say hello to your teammates and submit your first weekly check-in." : "Have a look at the teams suggested for you.",
    url: status === "accepted" ? `/teams/${team.id}` : "/teams",
    whatsapp: status === "accepted",
  });

  return NextResponse.json({ message: `Application ${status}` });
});
