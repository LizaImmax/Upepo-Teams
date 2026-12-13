import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, forbidden, notFound, ApiError } from "@/lib/api";
import { teamMentorIds } from "@/lib/endorsements";
import { summariseTeam, SummaryError } from "@/lib/summary";

// POST /api/teams/[id]/summary - the team's mentors (or an admin) ask Claude to
// summarise the last two weeks of check-ins. The team lead must opt in first.
export const POST = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const team = await prisma.team.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!team) throw notFound("Team");
  const mentors = await teamMentorIds(team.id);
  if (user.role !== "ADMIN" && !mentors.includes(user.id)) throw forbidden("Only this team's mentors can request a summary");
  try {
    const summary = await summariseTeam(team.id);
    return NextResponse.json({ summary }, { status: 201 });
  } catch (err) {
    if (err instanceof SummaryError) throw new ApiError(409, err.message);
    throw err;
  }
});
