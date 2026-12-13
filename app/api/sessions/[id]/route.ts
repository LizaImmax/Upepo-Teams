import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, forbidden, ApiError } from "@/lib/api";
import { sessionUpdateSchema } from "@/lib/validation";
import { findOverlappingSession, sessionInclude } from "@/lib/sessions";
import { notify } from "@/lib/notify";

type Ctx = { params: { id: string } };

async function load(id: string, userId: string) {
  const s = await prisma.mentorSession.findUnique({ where: { id }, include: sessionInclude });
  if (!s || (s.mentorId !== userId && s.menteeId !== userId)) throw notFound("Session");
  return s;
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  return NextResponse.json({ session: await load(params.id, user.id) });
});

/**
 * PATCH /api/sessions/[id]
 *  mentor: requested -> scheduled (confirm) | declined; scheduled -> completed (after start); set meetingUrl
 *  either: requested|scheduled -> cancelled
 *  mentee: feedback on a completed session
 */
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const s = await load(params.id, user.id);
  const body = await parseBody(req, sessionUpdateSchema);
  const isMentor = s.mentorId === user.id;

  const data: { status?: string; meetingUrl?: string | null; feedback?: string | null } = {};

  if (body.status && body.status !== s.status) {
    const to = body.status;
    const from = s.status;
    if (to === "scheduled" || to === "declined") {
      if (!isMentor) throw forbidden("Only the mentor can confirm or decline a session");
      if (from !== "requested") throw new ApiError(409, `This session is already ${from}`);
      if (to === "scheduled") {
        if (s.scheduledAt.getTime() < Date.now()) throw new ApiError(409, "This session's time has already passed");
        const clash = await findOverlappingSession(user.id, s.scheduledAt, s.duration, s.id);
        if (clash && clash.id !== s.id) throw new ApiError(409, "You already have another session at that time");
      }
    } else if (to === "completed") {
      if (!isMentor) throw forbidden("Only the mentor can mark a session completed");
      if (from !== "scheduled") throw new ApiError(409, "Only confirmed sessions can be completed");
      if (s.scheduledAt.getTime() > Date.now()) throw new ApiError(409, "This session hasn't started yet");
    } else if (to === "cancelled") {
      if (from !== "requested" && from !== "scheduled") throw new ApiError(409, `A ${from} session can't be cancelled`);
    }
    data.status = to;
  }

  if (body.meetingUrl !== undefined) {
    if (!isMentor) throw forbidden("Only the mentor can set the meeting link");
    data.meetingUrl = body.meetingUrl;
  }

  if (body.feedback !== undefined) {
    if (isMentor) throw forbidden("Feedback is left by the mentee");
    if ((data.status ?? s.status) !== "completed") throw new ApiError(409, "You can leave feedback after the session is completed");
    data.feedback = body.feedback;
  }

  const session = await prisma.mentorSession.update({ where: { id: s.id }, data, include: sessionInclude });

  const other = isMentor ? s.menteeId : s.mentorId;
  const titles: Record<string, string> = {
    scheduled: `Session confirmed: ${s.topic ?? "mentor session"}`,
    declined: `Your session request was declined: ${s.topic ?? "mentor session"}`,
    cancelled: `Session cancelled: ${s.topic ?? "mentor session"}`,
  };
  if (other && data.status && titles[data.status]) {
    await notify(other, {
      kind: "session",
      title: titles[data.status]!,
      body: data.status === "cancelled" ? `${user.name ?? "The other person"} cancelled it.` : undefined,
      url: "/mentorship/my-mentors",
      whatsapp: true,
    });
  }
  return NextResponse.json({ session });
});
