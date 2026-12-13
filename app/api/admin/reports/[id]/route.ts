import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden, notFound, badRequest } from "@/lib/api";
import { HIDEABLE, setHidden, type ReportTarget } from "@/lib/moderation";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

const schema = z.object({
  action: z.enum(["dismiss", "hide", "unhide", "archive-team"]),
  note: z.string().trim().max(1000).optional(),
});

// PATCH /api/admin/reports/[id] - admins act on a report
export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const admin = await requireUser();
  if (admin.role !== "ADMIN") throw forbidden();
  const { action, note } = await parseBody(req, schema);
  const report = await prisma.report.findUnique({ where: { id: params.id } });
  if (!report) throw notFound("Report");

  if (action === "hide" || action === "unhide") {
    if (!HIDEABLE.includes(report.targetType as ReportTarget)) throw badRequest("This kind of item can't be hidden");
    await setHidden(report.targetType, report.targetId, action === "hide");
  }
  if (action === "archive-team") {
    if (report.targetType !== "team") throw badRequest("Only teams can be archived");
    await prisma.team.update({ where: { id: report.targetId }, data: { status: "ARCHIVED" } });
  }

  const status = action === "dismiss" ? "dismissed" : "actioned";
  // Resolve every open report on the same item together.
  await prisma.report.updateMany({
    where: action === "unhide" ? { id: report.id } : { targetType: report.targetType, targetId: report.targetId, status: "open" },
    data: { status, resolvedById: admin.id, resolvedAt: new Date(), resolution: note ? `${action}: ${note}` : action },
  });
  return NextResponse.json({ ok: true, status });
});
