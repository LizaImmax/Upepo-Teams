import { prisma } from "./prisma";

/** Teams a user can link portfolio projects to. */
export function linkableTeams(userId: string) {
  return prisma.team.findMany({
    where: { members: { some: { userId, status: { in: ["ACTIVE", "COMPLETED"] } } } },
    select: { id: true, name: true },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * The verified record for one portfolio project: the member's role, their
 * check-ins on the linked team and endorsements about them or the team.
 */
export async function verifiedRecord(userId: string, teamId: string) {
  const [membership, checkIns, endorsements, team] = await Promise.all([
    prisma.teamMember.findUnique({ where: { teamId_userId: { teamId, userId } }, select: { role: true, status: true, joinedAt: true } }),
    prisma.teamCheckIn.findMany({
      where: { teamId, authorId: userId },
      orderBy: { week: "asc" },
      select: { week: true, accomplished: true, createdAt: true },
    }),
    prisma.endorsement.findMany({
      where: { teamId, hiddenAt: null, OR: [{ subjectId: userId }, { subjectId: null, kind: "organisation" }] },
      include: { author: { select: { id: true, name: true, headline: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true, name: true, status: true, createdAt: true, updatedAt: true, project: { select: { title: true, companyName: true } }, _count: { select: { members: { where: { status: { in: ["ACTIVE", "COMPLETED"] } } } } } },
    }),
  ]);
  if (!membership || !team) return null;
  const weeks = new Set(checkIns.map((c) => c.week));
  const mentorSignOffs = endorsements.filter((e) => e.kind === "mentor");
  return {
    team,
    role: mentorSignOffs[0]?.role ?? membership.role,
    joinedAt: membership.joinedAt,
    weeksCheckedIn: weeks.size,
    checkIns,
    mentorSignOffs,
    orgFeedback: endorsements.filter((e) => e.kind === "organisation"),
    verified: mentorSignOffs.length > 0,
  };
}
