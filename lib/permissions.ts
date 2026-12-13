import { prisma } from "./prisma";
import { forbidden, notFound } from "./api";

type SessionUser = { id: string; role: string };

export const isAdmin = (u: SessionUser) => u.role === "ADMIN";

/** Team leads are the creator, or an active member whose role contains "lead". */
export async function assertTeamManager(teamId: string, user: SessionUser) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { id: true, creatorId: true, maxMembers: true },
  });
  if (!team) throw notFound("Team");
  if (team.creatorId === user.id || isAdmin(user)) return team;

  const lead = await prisma.teamMember.findFirst({
    where: { teamId, userId: user.id, status: "ACTIVE", role: { contains: "lead", mode: "insensitive" } },
    select: { id: true },
  });
  if (!lead) throw forbidden("Only team leads can do that");
  return team;
}

export async function assertProjectOwner(projectId: string, user: SessionUser) {
  const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true, creatorId: true } });
  if (!project) throw notFound("Project");
  if (project.creatorId !== user.id && !isAdmin(user)) throw forbidden("Only the project creator can do that");
  return project;
}
