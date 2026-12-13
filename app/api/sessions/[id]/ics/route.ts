import { prisma } from "@/lib/prisma";
import { handler, requireUser, notFound } from "@/lib/api";
import { sessionIcs } from "@/lib/ics";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

// GET /api/sessions/[id]/ics - calendar file for the mentor or mentee
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const s = await prisma.mentorSession.findUnique({
    where: { id: params.id },
    include: { mentor: { select: { name: true } }, mentee: { select: { name: true } }, team: { select: { name: true } } },
  });
  if (!s || (s.mentorId !== user.id && s.menteeId !== user.id)) throw notFound("Session");
  const body = sessionIcs(
    { ...s, mentorName: s.mentor.name, menteeName: s.mentee?.name ?? null, teamName: s.team?.name ?? null },
    (process.env.NEXTAUTH_URL ?? "").replace(/\/$/, "")
  );
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="upepo-session-${s.id}.ics"`,
      "Cache-Control": "no-store",
    },
  });
});
