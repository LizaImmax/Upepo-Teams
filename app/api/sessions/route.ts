import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, badRequest, forbidden, notFound, ApiError } from "@/lib/api";
import { sessionCreateSchema } from "@/lib/validation";
import { findOverlappingSession, sessionInclude } from "@/lib/sessions";
import { notify } from "@/lib/notify";
import { fitsAvailability, parseAvailability } from "@/lib/availability";

export const dynamic = "force-dynamic";

const MIN_LEAD_MS = 60 * 60_000; // must book at least 1 hour ahead
const MAX_AHEAD_MS = 90 * 24 * 60 * 60_000; // and at most 90 days ahead

// GET /api/sessions?scope=upcoming|past|all - sessions where I'm mentor or mentee
export const GET = handler(async (req: Request) => {
  const user = await requireUser();
  const scope = new URL(req.url).searchParams.get("scope") ?? "upcoming";
  const now = new Date();

  const sessions = await prisma.mentorSession.findMany({
    where: {
      OR: [{ mentorId: user.id }, { menteeId: user.id }],
      ...(scope === "upcoming" && { scheduledAt: { gte: now }, status: { in: ["requested", "scheduled"] } }),
      ...(scope === "past" && {
        OR: [{ scheduledAt: { lt: now } }, { status: { in: ["completed", "cancelled", "declined"] } }],
      }),
    },
    include: sessionInclude,
    orderBy: { scheduledAt: scope === "past" ? "desc" : "asc" },
    take: 100,
  });
  return NextResponse.json({ sessions });
});

// POST /api/sessions - mentee requests a session with a mentor they're matched with
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const data = await parseBody(req, sessionCreateSchema);

  if (data.mentorId === user.id) throw badRequest("You can't book a session with yourself");

  const ms = data.scheduledAt.getTime() - Date.now();
  if (Number.isNaN(ms)) throw badRequest("scheduledAt: invalid date");
  if (ms < MIN_LEAD_MS) throw badRequest("Sessions must be booked at least 1 hour in advance");
  if (ms > MAX_AHEAD_MS) throw badRequest("Sessions can be booked up to 90 days ahead");

  const mentor = await prisma.user.findUnique({ where: { id: data.mentorId }, select: { role: true, availability: true, deletedAt: true } });
  if (!mentor || mentor.role !== "MENTOR" || mentor.deletedAt) throw notFound("Mentor");
  if (!fitsAvailability(parseAvailability(mentor.availability), data.scheduledAt, data.duration)) {
    throw badRequest("That time is outside your mentor's available hours. Please pick another slot.");
  }

  const mentorship = await prisma.mentorship.findFirst({
    where: { mentorId: data.mentorId, menteeId: user.id, status: "matched" },
    select: { id: true },
  });
  if (!mentorship) {
    throw forbidden("You can book sessions once this mentor has accepted your mentorship request");
  }

  if (data.teamId) {
    const member = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: data.teamId, userId: user.id } },
      select: { status: true },
    });
    if (member?.status !== "ACTIVE") throw forbidden("You can only book team sessions for teams you're on");
  }

  const mentorClash = await findOverlappingSession(data.mentorId, data.scheduledAt, data.duration);
  if (mentorClash) throw new ApiError(409, "Your mentor already has a session at that time. Please pick another slot.");
  const myClash = await findOverlappingSession(user.id, data.scheduledAt, data.duration);
  if (myClash) throw new ApiError(409, "You already have a session booked at that time.");

  const session = await prisma.mentorSession.create({
    data: {
      mentorId: data.mentorId,
      menteeId: user.id,
      teamId: data.teamId ?? null,
      scheduledAt: data.scheduledAt,
      duration: data.duration,
      type: data.teamId ? "team" : data.type,
      topic: data.topic,
      notes: data.notes ?? null,
      status: "requested",
    },
    include: sessionInclude,
  });
  await notify(data.mentorId, {
    kind: "session",
    title: `${user.name ?? "Your mentee"} requested a session: ${data.topic}`,
    url: "/mentorship/my-mentors",
    whatsapp: true,
  });
  return NextResponse.json({ session }, { status: 201 });
});
