import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CalendarClock, Users, BadgeCheck, Presentation, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell, Card } from "@/components/PageShell";
import { Badge } from "@/components/ui/Badge";
import { LocalTime } from "@/components/ui/LocalTime";
import { projectTypeLabel, difficultyLabel } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Real briefs · Upepo Teams",
  description: "Startups, NGOs and SMEs post real problems. Upepo teams solve them in 4–6 weeks and present at demo day.",
};

const steps = [
  { icon: Building2, title: "Post a brief", body: "Describe a real problem your organisation has. Keep it small enough for 4–6 weeks." },
  { icon: Users, title: "A team takes it on", body: "A balanced team of members, with an Upepo mentor, works on it and checks in every week." },
  { icon: Presentation, title: "Demo day", body: "The team presents what they built. You keep the work and meet the people behind it." },
  { icon: BadgeCheck, title: "Your feedback counts", body: "Your feedback goes on each member's verified record, which employers can see." },
];

export default async function BriefsPage() {
  const [briefs, nextDay] = await Promise.all([
    prisma.project.findMany({
      where: { isActive: true, hiddenAt: null, type: { in: ["COMPANY_SPONSORED", "SOCIAL_IMPACT"] } },
      include: { _count: { select: { teams: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.demoDay.findFirst({ where: { startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" } }),
  ]);

  return (
    <PageShell
      title="Real briefs from real organisations"
      subtitle="Startups, NGOs and SMEs post real problems. Upepo teams solve them, and members leave with work an employer can check."
      actions={
        <Link href="/projects/create?type=COMPANY_SPONSORED" className="inline-flex items-center gap-2 px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
          <Plus className="w-4 h-4" /> Post a brief
        </Link>
      }
    >
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {steps.map((s, i) => (
          <Card key={s.title} className="p-5">
            <s.icon className="w-6 h-6 text-trustworthyBlue" />
            <p className="font-semibold text-slate-900 mt-3">{i + 1}. {s.title}</p>
            <p className="text-sm text-slate-600 mt-1">{s.body}</p>
          </Card>
        ))}
      </div>

      {nextDay && (
        <Link href="/demo-day" className="flex items-center gap-3 p-4 mb-8 rounded-xl bg-orange-50 border border-energeticOrange/40 text-slate-800 hover:border-energeticOrange">
          <CalendarClock className="w-5 h-5 text-energeticOrange" />
          <span>Next demo day: <strong>{nextDay.title}</strong> · <LocalTime date={nextDay.startsAt} withTime={false} /></span>
        </Link>
      )}

      <h2 className="text-xl font-bold text-slate-900 mb-4">Open briefs</h2>
      {briefs.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-slate-600">No briefs are open right now. Are you an organisation with a problem to solve? <Link href="/projects/create?type=COMPANY_SPONSORED" className="text-trustworthyBlue hover:underline">Post the first one</Link>.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {briefs.map((b) => (
            <Link key={b.id} href={`/projects/${b.id}`} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-trustworthyBlue/50 transition flex flex-col">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge tone={projectTypeLabel[b.type]!.tone}>{projectTypeLabel[b.type]!.label}</Badge>
                <Badge tone={difficultyLabel[b.difficulty]!.tone}>{difficultyLabel[b.difficulty]!.label}</Badge>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{b.title}</h3>
              {b.companyName && <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><Building2 className="w-4 h-4" /> {b.companyName}</p>}
              <p className="text-slate-600 mt-2 line-clamp-3">{b.description}</p>
              <p className="text-sm text-slate-500 mt-auto pt-4">{b.estimatedWeeks} weeks · {b._count.teams} team{b._count.teams === 1 ? "" : "s"} working on it</p>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
