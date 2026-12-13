import { prisma } from "./prisma";

/** Feedback a person has received, with anonymous authors removed. */
export async function receivedFeedback(userId: string) {
  const rows = await prisma.feedback.findMany({
    where: { toUserId: userId },
    include: { fromUser: { select: { id: true, name: true, headline: true } }, team: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((f) => ({
    id: f.id,
    type: f.type,
    team: f.team,
    strengths: f.strengths,
    growthAreas: f.growthAreas,
    examples: f.examples,
    createdAt: f.createdAt,
    from: f.isAnonymous ? null : f.fromUser,
  }));
}
