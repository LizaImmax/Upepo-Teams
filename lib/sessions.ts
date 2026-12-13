import { prisma } from "./prisma";

export const ACTIVE_SESSION_STATUSES = ["requested", "scheduled"];
const MAX_DURATION_MIN = 90;

/**
 * Returns an active session of the given user (as mentor or mentee) that overlaps
 * [start, start + durationMin), excluding `excludeId`. Overlap is computed in JS
 * because each session has its own duration.
 */
export async function findOverlappingSession(
  userId: string,
  start: Date,
  durationMin: number,
  excludeId?: string
) {
  const end = new Date(start.getTime() + durationMin * 60_000);
  const candidates = await prisma.mentorSession.findMany({
    where: {
      status: { in: ACTIVE_SESSION_STATUSES },
      OR: [{ mentorId: userId }, { menteeId: userId }],
      scheduledAt: { gt: new Date(start.getTime() - MAX_DURATION_MIN * 60_000), lt: end },
      ...(excludeId && { id: { not: excludeId } }),
    },
    select: { id: true, scheduledAt: true, duration: true, mentorId: true },
  });
  return candidates.find((s) => s.scheduledAt.getTime() + s.duration * 60_000 > start.getTime()) ?? null;
}

export const sessionInclude = {
  mentor: { select: { id: true, name: true, image: true, headline: true } },
  mentee: { select: { id: true, name: true, image: true } },
  team: { select: { id: true, name: true } },
} as const;
