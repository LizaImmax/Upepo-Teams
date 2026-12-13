import { prisma } from "./prisma";

type U = { id: string; role: string };

/**
 * A mentor may sign off a member's work on a team if the mentor has worked
 * with the team (a team session) or with that member (a session or an
 * accepted mentorship). Admins may always.
 */
export async function canMentorEndorse(user: U, teamId: string, subjectId: string): Promise<boolean> {
  if (user.id === subjectId) return false;
  const member = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId, userId: subjectId } },
    select: { status: true },
  });
  if (!member || (member.status !== "ACTIVE" && member.status !== "COMPLETED")) return false;
  if (user.role === "ADMIN") return true;
  if (user.role !== "MENTOR") return false;

  const session = await prisma.mentorSession.findFirst({
    where: {
      mentorId: user.id,
      status: { in: ["scheduled", "completed"] },
      OR: [{ teamId }, { menteeId: subjectId }],
    },
    select: { id: true },
  });
  if (session) return true;
  const mentorship = await prisma.mentorship.findFirst({
    where: { mentorId: user.id, menteeId: subjectId, status: { in: ["matched", "completed"] } },
    select: { id: true },
  });
  return Boolean(mentorship);
}

/** Mentors who have worked with a team: they get its health alerts. */
export async function teamMentorIds(teamId: string): Promise<string[]> {
  const rows = await prisma.mentorSession.findMany({
    where: { teamId, status: { in: ["requested", "scheduled", "completed"] } },
    select: { mentorId: true },
    distinct: ["mentorId"],
  });
  return rows.map((r) => r.mentorId);
}

/** The organisation behind a team's project (its creator) can leave feedback. */
export async function canOrgEndorse(user: U, teamId: string): Promise<boolean> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { status: true, project: { select: { creatorId: true } } },
  });
  if (!team?.project) return false;
  if (team.status !== "ACTIVE" && team.status !== "COMPLETED") return false;
  return user.role === "ADMIN" || team.project.creatorId === user.id;
}
