import Link from "next/link";
import { Users, CalendarDays, Briefcase, GraduationCap, Plus, ArrowRight, Inbox, UserCog } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { sessionInclude } from "@/lib/sessions";
import { PageShell, Card } from "@/components/PageShell";
import { Badge } from "@/components/ui/Badge";
import { LocalTime } from "@/components/ui/LocalTime";
import { teamStatusLabel, sessionStatusLabel } from "@/lib/format";
import { healthForTeams } from "@/lib/checkins";
import { healthStyle } from "@/lib/health";
import { HealthDot } from "@/components/teams/HealthPanel";
import { VerifyEmailBanner } from "@/components/auth/VerifyEmailBanner";
import { emailEnabled } from "@/lib/email";

export const metadata = { title: "Dashboard · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePageUser("/dashboard");

  const [memberships, sessions, portfolioCount, mentorCount, requestsForMe, applicationsForMe, profile] = await Promise.all([
    prisma.teamMember.findMany({
      where: { userId: user.id, status: "ACTIVE" },
      include: { team: { include: { project: { select: { title: true } }, _count: { select: { members: { where: { status: "ACTIVE" } } } } } } },
      orderBy: { joinedAt: "desc" },
    }),
    prisma.mentorSession.findMany({
      where: { OR: [{ mentorId: user.id }, { menteeId: user.id }], status: { in: ["requested", "scheduled"] }, scheduledAt: { gte: new Date() } },
      include: sessionInclude,
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.portfolioProject.count({ where: { userId: user.id } }),
    prisma.mentorship.count({ where: { menteeId: user.id, status: "matched" } }),
    user.role === "MENTOR" ? prisma.mentorship.count({ where: { mentorId: user.id, status: "requested" } }) : Promise.resolve(0),
    prisma.teamApplication.count({ where: { status: "pending", team: { OR: [{ creatorId: user.id }, { members: { some: { userId: user.id, status: "ACTIVE", role: { contains: "lead", mode: "insensitive" } } } }] } } }),
    prisma.user.findUnique({ where: { id: user.id }, select: { bio: true, skills: true, email: true, emailVerified: true, password: true } }),
  ]);

  // Teams this mentor has worked with, worst health first.
  const mentoredTeams =
    user.role === "MENTOR" || user.role === "ADMIN"
      ? await prisma.team.findMany({
          where: {
            status: "ACTIVE",
            ...(user.role === "MENTOR" ? { mentorSessions: { some: { mentorId: user.id, status: { in: ["requested", "scheduled", "completed"] } } } } : {}),
          },
          select: { id: true, name: true },
          take: 100,
        })
      : [];
  const health = await healthForTeams([...memberships.map((m) => m.teamId), ...mentoredTeams.map((t) => t.id)]);
  const order = { red: 0, yellow: 1, green: 2, none: 3 } as const;
  const watchList = mentoredTeams
    .map((t) => ({ ...t, health: health.get(t.id)! }))
    .filter((t) => user.role === "MENTOR" || t.health.level !== "green")
    .sort((a, b) => order[a.health.level] - order[b.health.level])
    .slice(0, 8);

  const firstName = user.name?.split(" ")[0] ?? "there";
  const sessionRequests = sessions.filter((s) => s.mentorId === user.id && s.status === "requested").length;
  const todo = [
    !profile?.bio || !profile.skills.length ? { href: "/settings/profile", label: "Complete your profile so teams and mentors know you", icon: UserCog } : null,
    requestsForMe ? { href: "/mentorship/my-mentors", label: `${requestsForMe} mentorship request${requestsForMe === 1 ? "" : "s"} waiting`, icon: Inbox } : null,
    sessionRequests ? { href: "/mentorship/my-mentors", label: `${sessionRequests} session${sessionRequests === 1 ? "" : "s"} to confirm`, icon: CalendarDays } : null,
    applicationsForMe ? { href: memberships.find((m) => m.team.creatorId === user.id) ? `/teams/${memberships.find((m) => m.team.creatorId === user.id)!.teamId}/members` : "/teams", label: `${applicationsForMe} team application${applicationsForMe === 1 ? "" : "s"} to review`, icon: Users } : null,
  ].filter(Boolean) as { href: string; label: string; icon: typeof Inbox }[];

  const stats = [
    { label: "Active teams", value: memberships.length, icon: Users, href: "/teams" },
    { label: "Upcoming sessions", value: sessions.length, icon: CalendarDays, href: "/mentorship/my-mentors" },
    { label: "Mentors", value: mentorCount, icon: GraduationCap, href: "/mentorship/my-mentors" },
    { label: "Portfolio items", value: portfolioCount, icon: Briefcase, href: "/portfolio" },
  ];

  return (
    <PageShell title={`Welcome back, ${firstName} 👋`} subtitle="Here's what's happening across your teams and mentorship.">
      {emailEnabled() && profile?.password && !profile.emailVerified && <VerifyEmailBanner email={profile.email} />}
      {todo.length > 0 && (
        <Card className="p-5 mb-8 border-energeticOrange/40 bg-orange-50/40">
          <ul className="space-y-2">
            {todo.map((t) => (
              <li key={t.label}>
                <Link href={t.href} className="flex items-center gap-3 text-slate-800 hover:text-energeticOrange font-medium">
                  <t.icon className="w-5 h-5 text-energeticOrange" /> {t.label} <ArrowRight className="w-4 h-4 ml-auto" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition">
            <s.icon className="w-6 h-6 text-trustworthyBlue mb-3" />
            <p className="text-3xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </Link>
        ))}
      </div>

      {watchList.length > 0 && (
        <Card className="p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">{user.role === "ADMIN" ? "Teams that need attention" : "Teams you mentor"}</h2>
          <p className="text-sm text-slate-500 mb-4">From their check-ins over the last 3 weeks.</p>
          <ul className="divide-y divide-slate-100">
            {watchList.map((t) => (
              <li key={t.id}>
                <Link href={`/teams/${t.id}`} className="flex items-start gap-3 py-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg">
                  <span className="mt-1.5"><HealthDot level={t.health.level} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{t.name} <span className="font-normal text-sm text-slate-500">· {healthStyle[t.health.level].label}</span></p>
                    {t.health.reasons.length > 0 && <p className="text-sm text-slate-600">{t.health.reasons.join(". ")}</p>}
                  </div>
                  <ArrowRight className="w-4 h-4 mt-1 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">My teams</h2>
            <Link href="/teams/create" className="inline-flex items-center gap-1 text-sm font-semibold text-energeticOrange hover:underline"><Plus className="w-4 h-4" /> New team</Link>
          </div>
          {memberships.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 mb-4">You&apos;re not on a team yet.</p>
              <Link href="/teams" className="inline-block px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold">Find a team</Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {memberships.map((m) => (
                <li key={m.id}>
                  <Link href={`/teams/${m.teamId}`} className="flex items-center justify-between gap-4 py-4 hover:bg-slate-50 -mx-2 px-2 rounded-lg">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{m.team.name}</p>
                      <p className="text-sm text-slate-500 truncate">{m.role}{m.team.project && ` · ${m.team.project.title}`}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {health.get(m.teamId) && health.get(m.teamId)!.level !== "none" && <HealthDot level={health.get(m.teamId)!.level} />}
                      <span className="text-sm text-slate-500">{m.team._count.members}/{m.team.maxMembers}</span>
                      <Badge tone={teamStatusLabel[m.team.status]!.tone}>{teamStatusLabel[m.team.status]!.label}</Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Upcoming sessions</h2>
            <Link href="/mentorship/my-mentors" className="text-sm font-semibold text-trustworthyBlue hover:underline">All</Link>
          </div>
          {sessions.length === 0 ? (
            <p className="text-slate-500 text-sm">Nothing scheduled. <Link href="/mentors" className="text-trustworthyBlue hover:underline">Find a mentor</Link>.</p>
          ) : (
            <ul className="space-y-4">
              {sessions.map((s) => {
                const other = s.mentorId === user.id ? s.mentee?.name : s.mentor.name;
                const st = sessionStatusLabel[s.status]!;
                return (
                  <li key={s.id} className="border-l-4 border-trustworthyBlue pl-3">
                    <p className="font-medium text-slate-900 text-sm">{s.topic}</p>
                    <p className="text-xs text-slate-500"><LocalTime date={s.scheduledAt} /> · with {other}</p>
                    <div className="mt-1"><Badge tone={st.tone}>{st.label}</Badge></div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </PageShell>
  );
}
