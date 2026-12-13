import { prisma } from "@/lib/prisma";

export type PublicStats = {
  activeTeams: number;
  completedTeams: number;
  mentors: number;
  members: number;
};

/** Below this many teams the numbers look thin, so pages show what members get instead. */
export const STATS_THRESHOLD = 10;

/**
 * Real counts from the database, for the home and about pages. Never hard-code
 * marketing figures: people pay for plans on the strength of these pages.
 * Returns null if the database can't be reached, so the page still renders.
 */
export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const [activeTeams, completedTeams, mentors, members] = await Promise.all([
      prisma.team.count({ where: { status: { in: ["FORMING", "ACTIVE"] } } }),
      prisma.team.count({ where: { status: "COMPLETED" } }),
      prisma.user.count({ where: { role: "MENTOR", deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null } }),
    ]);
    return { activeTeams, completedTeams, mentors, members };
  } catch {
    return null;
  }
}

export function showStats(s: PublicStats | null): s is PublicStats {
  return !!s && s.activeTeams + s.completedTeams >= STATS_THRESHOLD;
}
