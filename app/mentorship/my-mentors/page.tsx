import Link from "next/link";
import { CalendarDays, GraduationCap, Inbox, CalendarPlus, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { sessionInclude } from "@/lib/sessions";
import { PageShell, Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SessionCard } from "@/components/mentorship/SessionCard";
import { MentorshipRequestActions, WithdrawRequestButton, EndMentorshipButton } from "@/components/mentorship/Actions";
import { mentorshipStatusLabel } from "@/lib/format";

export const metadata = { title: "Mentorship and sessions · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function MentorshipHubPage({ searchParams }: { searchParams: { booked?: string } }) {
  const user = await requirePageUser("/mentorship/my-mentors");
  const now = new Date();
  const isMentor = user.role === "MENTOR";
  const person = { select: { id: true, name: true, image: true, headline: true, email: true } };

  const [asMentee, asMentor, upcoming, past] = await Promise.all([
    prisma.mentorship.findMany({ where: { menteeId: user.id, status: { in: ["requested", "matched"] } }, include: { mentor: person }, orderBy: { createdAt: "desc" } }),
    isMentor
      ? prisma.mentorship.findMany({ where: { mentorId: user.id, status: { in: ["requested", "matched"] } }, include: { mentee: person }, orderBy: { createdAt: "asc" } })
      : Promise.resolve([]),
    prisma.mentorSession.findMany({
      where: { OR: [{ mentorId: user.id }, { menteeId: user.id }], status: { in: ["requested", "scheduled"] }, scheduledAt: { gte: new Date(now.getTime() - 3 * 3600_000) } },
      include: sessionInclude,
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.mentorSession.findMany({
      where: {
        OR: [{ mentorId: user.id }, { menteeId: user.id }],
        AND: [{ OR: [{ status: { in: ["completed", "cancelled", "declined"] } }, { scheduledAt: { lt: new Date(now.getTime() - 3 * 3600_000) } }] }],
      },
      include: sessionInclude,
      orderBy: { scheduledAt: "desc" },
      take: 20,
    }),
  ]);
  // A confirmed session whose time has passed still needs the mentor to mark it completed.
  const needsCompletion = past.filter((s) => s.status === "scheduled" && s.mentorId === user.id);
  const pastDone = past.filter((s) => !(s.status === "scheduled" && s.mentorId === user.id));

  const incoming = asMentor.filter((m) => m.status === "requested");
  const mentees = asMentor.filter((m) => m.status === "matched");

  return (
    <PageShell title="Mentorship" subtitle="Your mentors, mentees and sessions in one place.">
      {searchParams.booked && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" /> Session requested. You&apos;ll see it confirmed here once your mentor accepts.
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {isMentor && incoming.length > 0 && (
            <Card>
              <h2 className="px-5 pt-5 text-lg font-semibold text-slate-900 flex items-center gap-2"><Inbox className="w-5 h-5" /> Mentorship requests ({incoming.length})</h2>
              <ul className="divide-y divide-slate-100">
                {incoming.map((m) => (
                  <li key={m.id} className="p-5 flex flex-col sm:flex-row gap-4">
                    <Avatar name={m.mentee.name ?? m.mentee.email} image={m.mentee.image} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900">{m.mentee.name ?? m.mentee.email}</p>
                      {m.message ? <p className="text-sm text-slate-600 whitespace-pre-line mt-1">{m.message}</p> : <p className="text-sm text-slate-400 mt-1">No message</p>}
                    </div>
                    <MentorshipRequestActions id={m.id} />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {needsCompletion.length > 0 && (
            <Card>
              <h2 className="px-5 pt-5 text-lg font-semibold text-slate-900">Mark as completed</h2>
              <ul className="divide-y divide-slate-100">
                {needsCompletion.map((s) => <SessionCard key={s.id} s={s} viewerId={user.id} />)}
              </ul>
            </Card>
          )}

          <Card>
            <h2 className="px-5 pt-5 text-lg font-semibold text-slate-900 flex items-center gap-2"><CalendarDays className="w-5 h-5" /> Upcoming sessions</h2>
            {upcoming.length === 0 ? (
              <p className="p-5 text-slate-500">No sessions booked. {asMentee.some((m) => m.status === "matched") ? "Book one with your mentor →" : "Once a mentor accepts your request, you can book sessions."}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcoming.map((s) => <SessionCard key={s.id} s={s} viewerId={user.id} />)}
              </ul>
            )}
          </Card>

          {pastDone.length > 0 && (
            <Card>
              <h2 className="px-5 pt-5 text-lg font-semibold text-slate-900">Past sessions</h2>
              <ul className="divide-y divide-slate-100">
                {pastDone.map((s) => <SessionCard key={s.id} s={s} viewerId={user.id} />)}
              </ul>
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          {!(isMentor && asMentee.length === 0) && (
          <Card className="p-5">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><GraduationCap className="w-5 h-5" /> My mentors</h2>
            {asMentee.length === 0 ? (
              <EmptyState icon={GraduationCap} title="No mentors yet" body="Find someone whose experience matches your goals." action={{ href: "/mentors", label: "Browse mentors" }} />
            ) : (
              <ul className="space-y-4">
                {asMentee.map((m) => (
                  <li key={m.id} className="flex gap-3">
                    <Avatar name={m.mentor.name ?? "Mentor"} image={m.mentor.image} />
                    <div className="flex-1 min-w-0">
                      <Link href={`/mentors/${m.mentor.id}`} className="font-medium text-slate-900 hover:text-trustworthyBlue">{m.mentor.name}</Link>
                      {m.mentor.headline && <p className="text-xs text-slate-500 truncate">{m.mentor.headline}</p>}
                      <div className="flex items-center gap-3 mt-1.5">
                        <Badge tone={mentorshipStatusLabel[m.status]!.tone}>{mentorshipStatusLabel[m.status]!.label}</Badge>
                        {m.status === "matched" ? (
                          <Link href={`/mentors/${m.mentor.id}/book`} className="inline-flex items-center gap-1 text-sm font-semibold text-energeticOrange hover:underline"><CalendarPlus className="w-4 h-4" /> Book</Link>
                        ) : (
                          <WithdrawRequestButton id={m.id} />
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          )}

          {isMentor && (
            <Card className="p-5">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">My mentees ({mentees.length})</h2>
              {mentees.length === 0 ? (
                <p className="text-sm text-slate-500">Accepted mentees will appear here.</p>
              ) : (
                <ul className="space-y-3">
                  {mentees.map((m) => (
                    <li key={m.id} className="flex items-center gap-3">
                      <Avatar name={m.mentee.name ?? m.mentee.email} image={m.mentee.image} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{m.mentee.name ?? m.mentee.email}</p>
                        <EndMentorshipButton id={m.id} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
