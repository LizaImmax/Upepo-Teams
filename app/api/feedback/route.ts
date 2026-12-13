import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser } from "@/lib/api";
import { receivedFeedback } from "@/lib/feedback";

export const dynamic = "force-dynamic";

// GET /api/feedback - feedback I received (anonymous authors hidden) and gave
export const GET = handler(async () => {
  const user = await requireUser();
  const [received, given] = await Promise.all([
    receivedFeedback(user.id),
    prisma.feedback.findMany({
      where: { fromUserId: user.id },
      include: { toUser: { select: { id: true, name: true } }, team: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return NextResponse.json({ received, given });
});
