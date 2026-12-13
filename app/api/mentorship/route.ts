import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, badRequest, notFound, ApiError } from "@/lib/api";
import { mentorshipRequestSchema } from "@/lib/validation";
import { notify } from "@/lib/notify";

export const dynamic = "force-dynamic";

const person = { select: { id: true, name: true, email: true, image: true, headline: true, skills: true } };

// GET /api/mentorship - the signed-in user's mentorships, as mentee and as mentor
export const GET = handler(async () => {
  const user = await requireUser();
  const [asMentee, asMentor] = await Promise.all([
    prisma.mentorship.findMany({ where: { menteeId: user.id }, include: { mentor: person }, orderBy: { createdAt: "desc" } }),
    prisma.mentorship.findMany({ where: { mentorId: user.id }, include: { mentee: person }, orderBy: { createdAt: "desc" } }),
  ]);
  return NextResponse.json({ asMentee, asMentor });
});

// POST /api/mentorship - request mentorship from a mentor
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const { mentorId, message } = await parseBody(req, mentorshipRequestSchema);

  if (mentorId === user.id) throw badRequest("You can't mentor yourself");
  const mentor = await prisma.user.findUnique({ where: { id: mentorId }, select: { role: true, maxMentees: true, deletedAt: true } });
  if (!mentor || mentor.role !== "MENTOR" || mentor.deletedAt) throw notFound("Mentor");
  if (mentor.maxMentees != null) {
    const matched = await prisma.mentorship.count({ where: { mentorId, status: "matched" } });
    if (matched >= mentor.maxMentees) throw new ApiError(409, "This mentor isn't taking new mentees right now. Try another mentor.");
  }

  const open = await prisma.mentorship.findFirst({
    where: { mentorId, menteeId: user.id, status: { in: ["requested", "matched"] } },
  });
  if (open) {
    throw new ApiError(409, open.status === "matched" ? "This mentor is already mentoring you" : "You already have a pending request with this mentor");
  }

  const mentorship = await prisma.mentorship.create({
    data: { mentorId, menteeId: user.id, message: message ?? null },
  });
  await notify(mentorId, {
    kind: "mentorship",
    title: `${user.name ?? "A member"} asked you to be their mentor`,
    body: message ?? undefined,
    url: "/mentorship/my-mentors",
    whatsapp: true,
  });
  return NextResponse.json({ mentorship }, { status: 201 });
});
