import { prisma } from "./prisma";
import { teamHealth } from "./health";
import { notify } from "./notify";
import { teamMentorIds } from "./endorsements";

export type CheckInData = {
  week: number;
  accomplishments: string;
  nextWeekGoals: string;
  blockers: string | null;
  healthStatus: "green" | "yellow" | "red";
  mentorSupportNeeded?: string | null;
  teamDynamics?: string | null;
  personalReflection?: string | null;
};

/** Week number of the team's project, counted from when the team was created. */
export function currentWeek(createdAt: Date, totalWeeks = 10, now = new Date()) {
  return Math.min(totalWeeks, Math.max(1, Math.floor((now.getTime() - createdAt.getTime()) / (7 * 864e5)) + 1));
}

export async function teamHealthFor(teamId: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: {
      status: true,
      createdAt: true,
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
      checkIns: {
        where: { createdAt: { gte: new Date(Date.now() - 21 * 864e5) } },
        select: { healthStatus: true, createdAt: true, blockers: true, authorId: true },
      },
    },
  });
  if (!team) return null;
  return teamHealth({ status: team.status, activeSince: team.createdAt, memberCount: team._count.members, checkIns: team.checkIns });
}

/** Saves a check-in and alerts the team's mentors and leads if health turns red. */
export async function createCheckIn(teamId: string, authorId: string, d: CheckInData) {
  const before = await teamHealthFor(teamId);
  const checkIn = await prisma.$transaction(async (tx) => {
    const c = await tx.teamCheckIn.create({
      data: {
        teamId,
        authorId,
        week: d.week,
        accomplished: d.accomplishments,
        nextGoals: d.nextWeekGoals,
        blockers: d.blockers,
        healthStatus: d.healthStatus,
        mentorSupport: d.mentorSupportNeeded ?? null,
        teamDynamics: d.teamDynamics ?? null,
      },
    });
    // The private reflection is stored per user, not on the shared team check-in.
    if (d.personalReflection) {
      await tx.reflection.create({
        data: { userId: authorId, week: d.week, learnings: d.personalReflection, accomplishments: d.accomplishments },
      });
    }
    return c;
  });

  const after = await teamHealthFor(teamId);
  if (after?.level === "red" && before?.level !== "red") await alertTeamNeedsHelp(teamId, after.reasons);
  return checkIn;
}

export async function alertTeamNeedsHelp(teamId: string, reasons: string[], dedupeKey?: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: {
      name: true,
      creatorId: true,
      members: { where: { status: "ACTIVE", role: { contains: "lead", mode: "insensitive" } }, select: { userId: true } },
    },
  });
  if (!team) return;
  const mentors = await teamMentorIds(teamId);
  const leads = [team.creatorId, ...team.members.map((m) => m.userId)];
  await notify([...mentors, ...leads], {
    kind: "team_health",
    title: `${team.name} needs help`,
    body: reasons.join(". "),
    url: `/teams/${teamId}`,
    whatsapp: true,
    dedupeKey,
  });
}

/** Health for many teams at once (dashboards). */
export async function healthForTeams(teamIds: string[]) {
  if (teamIds.length === 0) return new Map<string, ReturnType<typeof teamHealth>>();
  const teams = await prisma.team.findMany({
    where: { id: { in: teamIds } },
    select: {
      id: true, status: true, createdAt: true,
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
      checkIns: { where: { createdAt: { gte: new Date(Date.now() - 21 * 864e5) } }, select: { healthStatus: true, createdAt: true, blockers: true, authorId: true } },
    },
  });
  return new Map(teams.map((t) => [t.id, teamHealth({ status: t.status, activeSince: t.createdAt, memberCount: t._count.members, checkIns: t.checkIns })]));
}
