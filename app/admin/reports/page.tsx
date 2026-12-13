import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { LocalTime } from "@/components/ui/LocalTime";
import { ReportActions } from "@/components/moderation/ReportActions";
import { HIDEABLE, REPORT_REASONS, describeTarget, type ReportTarget } from "@/lib/moderation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reports · Admin · Upepo Teams" };

export default async function ReportsPage({ searchParams }: { searchParams: { status?: string } }) {
  const admin = await requirePageUser("/admin/reports");
  if (admin.role !== "ADMIN") redirect("/dashboard");
  const status = ["open", "actioned", "dismissed"].includes(searchParams.status ?? "") ? searchParams.status! : "open";

  const reports = await prisma.report.findMany({
    where: { status },
    include: { reporter: { select: { name: true, email: true } }, resolvedBy: { select: { name: true } } },
    orderBy: { createdAt: status === "open" ? "asc" : "desc" },
    take: 100,
  });
  const targets = await Promise.all(reports.map((r) => describeTarget(r.targetType, r.targetId)));
  const counts = await prisma.report.groupBy({ by: ["targetType", "targetId"], where: { status: "open" }, _count: true });
  const countOf = (t: string, id: string) => counts.find((c) => c.targetType === t && c.targetId === id)?._count ?? 0;

  return (
    <PageShell title="Reports" subtitle="Reports from members. Open reports are oldest first." back={{ href: "/admin", label: "Admin" }}>
      <nav className="flex gap-2 mb-6" aria-label="Report status">
        {["open", "actioned", "dismissed"].map((s) => (
          <Link key={s} href={`/admin/reports?status=${s}`} aria-current={s === status ? "page" : undefined} className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize ${s === status ? "bg-trustworthyBlue text-white" : "bg-white border border-slate-200 text-slate-700"}`}>
            {s}
          </Link>
        ))}
      </nav>
      {reports.length === 0 ? (
        <Card className="p-10 text-center text-slate-600">No {status} reports.</Card>
      ) : (
        <ul className="space-y-4">
          {reports.map((r, i) => {
            const t = targets[i];
            const n = countOf(r.targetType, r.targetId);
            return (
              <li key={r.id}>
                <Card className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {t ? (t.url ? <Link href={t.url} className="hover:underline">{t.label}</Link> : t.label) : `Deleted ${r.targetType}`}
                        {t?.hidden && <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">Hidden</span>}
                      </p>
                      <p className="text-sm text-slate-600">
                        {REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS] ?? r.reason} · reported by {r.reporter.name ?? r.reporter.email} · <LocalTime date={r.createdAt} />
                        {n > 1 && status === "open" && <> · <strong>{n} open reports</strong></>}
                      </p>
                    </div>
                  </div>
                  {r.details && <p className="text-slate-700 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap">{r.details}</p>}
                  {status === "open" && t ? (
                    <ReportActions id={r.id} canHide={HIDEABLE.includes(r.targetType as ReportTarget)} hidden={t.hidden} isTeam={r.targetType === "team"} />
                  ) : r.resolution ? (
                    <p className="text-sm text-slate-500">{r.resolution} by {r.resolvedBy?.name ?? "an admin"}</p>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
