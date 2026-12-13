import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound, forbidden, ApiError } from "@/lib/api";
import { mentorshipUpdateSchema } from "@/lib/validation";
import { notify } from "@/lib/notify";

type Ctx = { params: { id: string } };

async function load(id: string, userId: string) {
  const m = await prisma.mentorship.findUnique({
    where: { id },
    include: {
      mentor: { select: { id: true, name: true, image: true, headline: true } },
      mentee: { select: { id: true, name: true, image: true } },
    },
  });
  if (!m || (m.mentorId !== userId && m.menteeId !== userId)) throw notFound("Mentorship");
  return m;
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  return NextResponse.json({ mentorship: await load(params.id, user.id) });
});

// PUT /api/mentorship/[id] - mentor accepts (matched) / declines; either side can complete
export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const m = await load(params.id, user.id);
  const { status } = await parseBody(req, mentorshipUpdateSchema);

  if (status === "matched" || status === "declined") {
    if (m.mentorId !== user.id) throw forbidden("Only the mentor can respond to a request");
    if (m.status !== "requested") throw new ApiError(409, `This request was already ${m.status}`);
  }
  if (status === "completed" && m.status !== "matched") throw new ApiError(409, "Only active mentorships can be completed");
  if (status === "matched") {
    const me = await prisma.user.findUnique({ where: { id: user.id }, select: { maxMentees: true } });
    if (me?.maxMentees != null) {
      const matched = await prisma.mentorship.count({ where: { mentorId: user.id, status: "matched" } });
      if (matched >= me.maxMentees) {
        throw new ApiError(409, `You've reached your limit of ${me.maxMentees} mentees. Raise it in Settings → Availability, or finish a mentorship first.`);
      }
    }
  }

  const mentorship = await prisma.mentorship.update({ where: { id: m.id }, data: { status } });
  if (status === "matched" || status === "declined") {
    await notify(m.menteeId, {
      kind: "mentorship",
      title: status === "matched" ? `${user.name ?? "Your mentor"} accepted your mentorship request` : `${user.name ?? "The mentor"} can't take on your request right now`,
      body: status === "matched" ? "You can now book sessions with them." : "Try another mentor whose skills fit what you need.",
      url: status === "matched" ? `/mentors/${m.mentorId}/book` : "/mentors",
      whatsapp: status === "matched",
    });
  }
  return NextResponse.json({ mentorship });
});

// DELETE /api/mentorship/[id] - mentee withdraws a pending request
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const m = await load(params.id, user.id);
  if (m.menteeId !== user.id || m.status !== "requested") {
    throw forbidden("Only pending requests can be withdrawn, by the person who sent them");
  }
  await prisma.mentorship.delete({ where: { id: m.id } });
  return NextResponse.json({ message: "Request withdrawn" });
});
