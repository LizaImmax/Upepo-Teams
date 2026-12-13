import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser } from "@/lib/api";

export const dynamic = "force-dynamic";

// GET /api/notifications - latest 30 and the unread count
export const GET = handler(async () => {
  const user = await requireUser();
  const [notifications, unread] = await Promise.all([
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
  ]);
  return NextResponse.json({ notifications, unread });
});

// POST /api/notifications - mark some ({ ids }) or all ({}) as read
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const { ids } = await parseBody(req, z.object({ ids: z.array(z.string()).max(100).optional() }));
  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null, ...(ids && { id: { in: ids } }) },
    data: { readAt: new Date() },
  });
  return NextResponse.json({ ok: true });
});
