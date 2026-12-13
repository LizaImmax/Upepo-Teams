import type { Metadata } from "next";
import Link from "next/link";
import { Presentation, ExternalLink, PlayCircle, Radio } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { LocalTime } from "@/components/ui/LocalTime";
import { EmptyState } from "@/components/ui/EmptyState";
import { DemoDayForm } from "@/components/DemoDayForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Demo day · Upepo Teams",
  description: "Teams present what they built for real organisations. Watch live or catch up on past demo days.",
};

export default async function DemoDayPage() {
  const user = await getSessionUser();
  const days = await prisma.demoDay.findMany({
    orderBy: { startsAt: "desc" },
    take: 12,
    include: {
      entries: {
        orderBy: { createdAt: "asc" },
        include: { team: { select: { id: true, name: true, project: { select: { title: true, companyName: true } }, _count: { select: { members: { where: { status: { in: ["ACTIVE", "COMPLETED"] } } } } } } } },
      },
    },
  });
  const now = new Date();
  const upcoming = days.filter((d) => d.startsAt >= now).reverse();
  const past = days.filter((d) => d.startsAt < now);

  return (
    <PageShell title="Demo day" subtitle="At the end of each cycle, teams present what they built to the organisations that set the briefs, mentors and employers. Anyone can watch.">
      {user?.role === "ADMIN" && (
        <Card className="p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Schedule a demo day</h2>
          <DemoDayForm />
        </Card>
      )}

      {days.length === 0 && (
        <EmptyState icon={Presentation} title="No demo days scheduled yet" body="The first one will be announced here. Team leads can sign their team up from the team page." action={{ href: "/briefs", label: "See real briefs" }} />
      )}

      {upcoming.map((d) => <DayCard key={d.id} day={d} upcoming />)}
      {past.length > 0 && <h2 className="text-xl font-bold text-slate-900 mt-12 mb-4">Past demo days</h2>}
      {past.map((d) => <DayCard key={d.id} day={d} />)}
    </PageShell>
  );
}

type Day = Awaited<ReturnType<typeof prisma.demoDay.findMany<{ include: { entries: { include: { team: { select: { id: true; name: true; project: { select: { title: true; companyName: true } }; _count: { select: { members: true } } } } } } } }>>>[number];

function DayCard({ day, upcoming = false }: { day: Day; upcoming?: boolean }) {
  return (
    <Card className={`p-6 mb-6 ${upcoming ? "border-energeticOrange/50" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {upcoming && <p className="text-xs font-semibold uppercase tracking-wide text-energeticOrange">Coming up</p>}
          <h2 className="text-2xl font-bold text-slate-900">{day.title}</h2>
          <p className="text-slate-600"><LocalTime date={day.startsAt} /></p>
        </div>
        {day.streamUrl && (
          <a href={day.streamUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
            {upcoming ? <Radio className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />} {upcoming ? "Watch live" : "Watch recording"}
          </a>
        )}
      </div>
      {day.description && <p className="text-slate-700 mt-3 whitespace-pre-line">{day.description}</p>}
      <h3 className="font-semibold text-slate-900 mt-6 mb-3">{day.entries.length === 0 ? "Line-up to be announced" : `Line-up · ${day.entries.length} team${day.entries.length === 1 ? "" : "s"}`}</h3>
      <ul className="grid md:grid-cols-2 gap-4">
        {day.entries.map((e) => (
          <li key={e.id} className="rounded-lg border border-slate-200 p-4">
            <Link href={`/teams/${e.team.id}`} className="font-semibold text-slate-900 hover:text-trustworthyBlue">{e.team.name}</Link>
            {e.team.project && (
              <p className="text-sm text-slate-500">{e.team.project.title}{e.team.project.companyName ? ` · for ${e.team.project.companyName}` : ""} · {e.team._count.members} members</p>
            )}
            <p className="text-sm text-slate-700 mt-2">{e.summary}</p>
            <div className="flex gap-4 mt-2 text-sm font-semibold">
              {e.demoUrl && <a href={e.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-trustworthyBlue hover:underline"><ExternalLink className="w-4 h-4" /> Demo</a>}
              {e.videoUrl && <a href={e.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-trustworthyBlue hover:underline"><PlayCircle className="w-4 h-4" /> Video</a>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
