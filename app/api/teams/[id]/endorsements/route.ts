import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden, notFound } from "@/lib/api";
import { canMentorEndorse, canOrgEndorse } from "@/lib/endorsements";
import { notify } from "@/lib/notify";

type Ctx = { params: { id: string } };

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("mentor"),
    subjectId: z.string().min(1),
    role: z.string().trim().min(2, "confirm the role they played").max(80),
    statement: z.string().trim().min(20, "write at least a sentence about their work").max(1500),
  }),
  z.object({
    kind: z.literal("organisation"),
    statement: z.string().trim().min(20, "write at least a sentence of feedback").max(2000),
  }),
]);

// POST /api/teams/[id]/endorsements - a mentor signs off a member, or the
// organisation behind the brief leaves feedback for the team. Posting again
// replaces your earlier endorsement.
export const POST = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { id: true, name: true } });
  if (!team) throw notFound("Team");
  const d = await parseBody(req, schema);

  if (d.kind === "mentor") {
    if (!(await canMentorEndorse(user, team.id, d.subjectId))) {
      throw forbidden("Only a mentor who has worked with this team or member can sign off their work");
    }
  } else if (!(await canOrgEndorse(user, team.id))) {
    throw forbidden("Only the organisation that posted this team's brief can leave feedback");
  }

  const subjectId = d.kind === "mentor" ? d.subjectId : null;
  const role = d.kind === "mentor" ? d.role : null;
  // A compound unique with a null column can't be used in upsert, so do it by hand.
  const existing = await prisma.endorsement.findFirst({ where: { teamId: team.id, authorId: user.id, subjectId } });
  const endorsement = existing
    ? await prisma.endorsement.update({ where: { id: existing.id }, data: { statement: d.statement, role, kind: d.kind } })
    : await prisma.endorsement.create({
        data: { teamId: team.id, authorId: user.id, subjectId, role, statement: d.statement, kind: d.kind },
      });

  if (!existing) {
    if (subjectId) {
      await notify(subjectId, {
        kind: "endorsement",
        title: `${user.name ?? "Your mentor"} signed off your work on ${team.name}`,
        body: "It now shows as verified on your public portfolio.",
        url: "/portfolio",
        whatsapp: true,
      });
    } else {
      const members = await prisma.teamMember.findMany({ where: { teamId: team.id, status: { in: ["ACTIVE", "COMPLETED"] } }, select: { userId: true } });
      await notify(members.map((m) => m.userId), {
        kind: "endorsement",
        title: `New feedback on ${team.name} from the organisation`,
        url: `/teams/${team.id}`,
        whatsapp: true,
      });
    }
  }
  return NextResponse.json({ endorsement }, { status: existing ? 200 : 201 });
});
