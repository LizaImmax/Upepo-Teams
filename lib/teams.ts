import { prisma } from "./prisma";

/** Non-throwing version of assertTeamManager, for pages. */
export async function canManageTeam(team: { id: string; creatorId: string }, user: { id: string; role: string } | null) {
  if (!user) return false;
  if (team.creatorId === user.id || user.role === "ADMIN") return true;
  const lead = await prisma.teamMember.findFirst({
    where: { teamId: team.id, userId: user.id, status: "ACTIVE", role: { contains: "lead", mode: "insensitive" } },
    select: { id: true },
  });
  return Boolean(lead);
}
