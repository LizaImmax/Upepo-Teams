import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, badRequest } from "@/lib/api";
import { ACTIVE_SESSION_STATUSES } from "@/lib/sessions";
import { parseAvailability } from "@/lib/availability";

type Ctx = { params: { id: string } };

// GET /api/mentors/[id]/busy?from=ISO&to=ISO - busy intervals only (no details), max 14 days
export const GET = handler(async (req: Request, { params }: Ctx) => {
  await requireUser();
  const sp = new URL(req.url).searchParams;
  const from = new Date(sp.get("from") ?? Date.now());
  const to = new Date(sp.get("to") ?? from.getTime() + 7 * 864e5);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from) throw badRequest("Invalid range");
  if (to.getTime() - from.getTime() > 14 * 864e5) throw badRequest("Range too large");

  const sessions = await prisma.mentorSession.findMany({
    where: {
      status: { in: ACTIVE_SESSION_STATUSES },
      OR: [{ mentorId: params.id }, { menteeId: params.id }],
      scheduledAt: { gte: new Date(from.getTime() - 90 * 60_000), lt: to },
    },
    select: { scheduledAt: true, duration: true },
  });
  const mentor = await prisma.user.findUnique({ where: { id: params.id }, select: { availability: true } });
  return NextResponse.json({
    availability: parseAvailability(mentor?.availability),
    busy: sessions.map((s) => ({ start: s.scheduledAt, end: new Date(s.scheduledAt.getTime() + s.duration * 60_000) })),
  });
});
