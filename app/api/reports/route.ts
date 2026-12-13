import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, badRequest, notFound, tooManyRequests } from "@/lib/api";
import { describeTarget, reportSchema } from "@/lib/moderation";
import { hit } from "@/lib/ratelimit";
import { notify } from "@/lib/notify";

export const dynamic = "force-dynamic";

// POST /api/reports - report a person or content to admins
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const rate = hit(`report:${user.id}`, { limit: 10, windowMs: 60 * 60_000 });
  if (!rate.ok) throw tooManyRequests(rate.retryAfter);

  const data = await parseBody(req, reportSchema);
  if (data.targetType === "user" && data.targetId === user.id) throw badRequest("You can't report yourself");
  const target = await describeTarget(data.targetType, data.targetId);
  if (!target) throw notFound("That item");

  // One open report per person per item is enough.
  const existing = await prisma.report.findFirst({
    where: { reporterId: user.id, targetType: data.targetType, targetId: data.targetId, status: "open" },
    select: { id: true },
  });
  const report = existing
    ? await prisma.report.update({ where: { id: existing.id }, data: { reason: data.reason, details: data.details ?? null } })
    : await prisma.report.create({
        data: { reporterId: user.id, targetType: data.targetType, targetId: data.targetId, reason: data.reason, details: data.details ?? null },
      });

  if (!existing) {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN", deletedAt: null }, select: { id: true } });
    await notify(admins.map((a) => a.id), { kind: "report", title: `New report: ${target.label}`, url: "/admin/reports", dedupeKey: `report:${report.id}` });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
});
