import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Users, Target, Globe2, Pencil, UserCog, CheckCircle2, Circle, BadgeCheck, Building2, Presentation } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { canManageTeam } from "@/lib/teams";
import { PageShell, Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LocalTime } from "@/components/ui/LocalTime";
import { JoinTeamForm, LeaveTeamButton, CheckInButton } from "@/components/teams/TeamActions";
import { teamStatusLabel, projectTypeLabel, difficultyLabel } from "@/lib/format";
import { teamHealth } from "@/lib/health";
import { skillGaps } from "@/lib/matching";
import { canMentorEndorse, canOrgEndorse, teamMentorIds } from "@/lib/endorsements";
import { HealthPanel } from "@/components/teams/HealthPanel";
import { MentorSignOff, OrgFeedback, DemoDaySignup } from "@/components/teams/Endorse";
import { SummaryCard } from "@/components/teams/SummaryCard";
import { summariesEnabled } from "@/lib/summary";
import { teamActivity } from "@/lib/activity";
import { TeamFeed } from "@/components/teams/TeamFeed";
import { GiveFeedback } from "@/components/teams/GiveFeedback";
import { ReportButton } from "@/components/moderation/ReportButton";

export const dynamic = "force-dynamic";

const stages = [
  { name: "Learning", until: 1 },
  { name: "Planning", until: 2 },
  { name: "Execution", until: 8 },
  { name: "Reflection", until: 9 },
  { name: "Showcase", until: 10 },
];

const checkInHealth = {
  green: { label: "On track", cls: "text-green-700 bg-green-50" },
  yellow: { label: "Some concerns", cls: "text-amber-700 bg-amber-50" },
  red: { label: "Needs help", cls: "text-red-700 bg-red-50" },
} as Record<string, { label: string; cls: string }>;

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const t = await prisma.team.findUnique({ where: { id: params.id }, select: { name: true, description: true, requiredSkills: true } });
  if (!t) return { title: "Team not found · Upepo Teams" };
  const description = t.description.slice(0, 160);
  return { title: `${t.name} · Upepo Teams`, description, openGraph: { title: t.name, description } };
}

export default async function TeamDetailPage({ params }: { params: { id: string } }) {
  const team = await prisma.team.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true } },
      project: true,
      members: {
        where: { status: "ACTIVE" },
        include: { user: { select: { id: true, name: true, image: true, skills: true } } },
        orderBy: { joinedAt: "asc" },
      },
      checkIns: { orderBy: { createdAt: "desc" }, take: 20, include: { author: { select: { name: true } } } },
      endorsements: {
        where: { hiddenAt: null },
        orderBy: { createdAt: "asc" },
        include: { author: { select: { id: true, name: true, headline: true } }, subject: { select: { id: true, name: true } } },
      },
      demoDayEntries: { include: { demoDay: { select: { id: true, title: true, startsAt: true } } } },
      summaries: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { applications: { where: { status: "pending" } } } },
    },
  });
  if (!team) notFound();

  const user = await getSessionUser();
  const isMember = !!user && team.members.some((m) => m.userId === user.id);
  const isManager = await canManageTeam(team, user);
  const pendingApplication = user
    ? await prisma.teamApplication.findFirst({ where: { teamId: team.id, userId: user.id, status: "pending" }, select: { id: true } })
    : null;

  const totalWeeks = team.project?.estimatedWeeks ?? 10;
  const week = Math.min(totalWeeks, Math.max(1, Math.floor((Date.now() - team.createdAt.getTime()) / (7 * 864e5)) + 1));
  const scaled = (w: number) => Math.round((w / 10) * totalWeeks);
  const currentStage = team.status === "FORMING" ? -1 : stages.findIndex((s) => week <= scaled(s.until));
  const spots = team.maxMembers - team.members.length;
  const st = teamStatusLabel[team.status]!;

  // Health is shown to the team, its mentors and admins; never publicly.
  const mentorIds = await teamMentorIds(team.id);
  const isTeamMentor = !!user && mentorIds.includes(user.id);
  const canSeeHealth = isMember || isManager || isTeamMentor || user?.role === "ADMIN";
  const health = teamHealth({
    status: team.status,
    activeSince: team.createdAt,
    memberCount: team.members.length,
    checkIns: team.checkIns.filter((c) => c.createdAt.getTime() > Date.now() - 21 * 864e5),
  });
  const gaps = skillGaps(team);

  // AI summary of check-ins: mentors and admins generate, the team can read it.
  const latestSummary = team.summaries[0];
  const canGenerateSummary = (isTeamMentor || user?.role === "ADMIN") && team.aiSummaries && summariesEnabled();
  const summaryNote = !team.aiSummaries
    ? isManager
      ? "Turn on AI summaries in Edit to let your mentors get a short summary of recent check-ins."
      : "The team lead hasn't turned on AI summaries."
    : !summariesEnabled()
      ? "AI summaries aren't set up on this site yet."
      : "No summary yet.";
  const showSummary = canSeeHealth && team.status === "ACTIVE" && (latestSummary || isTeamMentor || isManager || user?.role === "ADMIN");

  const mentorSignOffs = team.endorsements.filter((e) => e.kind === "mentor");
  const orgFeedback = team.endorsements.filter((e) => e.kind === "organisation");
  const verifiedBy = (userId: string) => mentorSignOffs.filter((e) => e.subjectId === userId);

  // What the viewer can do.
  const endorsable =
    user && (user.role === "MENTOR" || user.role === "ADMIN")
      ? (await Promise.all(team.members.map(async (m) => ((await canMentorEndorse(user, team.id, m.userId)) ? m : null)))).filter(
          (m): m is (typeof team.members)[number] => m !== null
        )
      : [];
  const canGiveOrgFeedback = user ? await canOrgEndorse(user, team.id) : false;
  const upcomingDays =
    isManager && (team.status === "ACTIVE" || team.status === "COMPLETED")
      ? await prisma.demoDay.findMany({ where: { startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, take: 5 })
      : [];

  // Activity feed and feedback: the team, its mentors and admins.
  const insider = isMember || isTeamMentor || user?.role === "ADMIN";
  const activity = insider ? await teamActivity(team.id) : [];
  const feedbackOpen = (isMember || isTeamMentor) && (team.status === "ACTIVE" || team.status === "COMPLETED");
  const given = feedbackOpen
    ? await prisma.feedback.findMany({ where: { teamId: team.id, fromUserId: user!.id }, select: { toUserId: true, strengths: true, growthAreas: true, examples: true, isAnonymous: true } })
    : [];
  const mates = feedbackOpen
    ? team.members
        .filter((m) => m.userId !== user!.id && (m.status === "ACTIVE" || m.status === "COMPLETED"))
        .map((m) => ({ id: m.userId, name: m.user.name, given: given.find((g) => g.toUserId === m.userId) }))
    : [];

  return (
    <PageShell
      title={team.name}
      back={{ href: "/teams", label: "All teams" }}
      actions={
        isManager ? (
          <>
            <Link href={`/teams/${team.id}/members`} className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white rounded-lg font-semibold text-slate-700 hover:bg-slate-50">
              <UserCog className="w-4 h-4" /> Members
              {team._count.applications > 0 && <span className="ml-1 px-2 py-0.5 rounded-full bg-energeticOrange text-white text-xs">{team._count.applications}</span>}
            </Link>
            <Link href={`/teams/${team.id}/edit`} className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">
              <Pencil className="w-4 h-4" /> Edit
            </Link>
          </>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-3 -mt-4 mb-8 text-sm text-slate-600">
        <Badge tone={st.tone}>{st.label}</Badge>
        <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {team.members.length}/{team.maxMembers} members</span>
        {team.preferredTimezone && <span className="flex items-center gap-1.5"><Globe2 className="w-4 h-4" /> {team.preferredTimezone}</span>}
        <span>Started by {team.creator.name ?? "a member"}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">About this team</h2>
            <p className="text-slate-700 whitespace-pre-line">{team.description}</p>
            {team.requiredSkills.length > 0 && (
              <div className="mt-5">
                <p className="text-sm font-medium text-slate-500 mb-2">Skills the team needs</p>
                <div className="flex flex-wrap gap-2">
                  {team.requiredSkills.map((s) => {
                    const missing = gaps.includes(s);
                    return (
                      <span key={s} className={`px-3 py-1 rounded-full text-sm font-medium ${missing ? "bg-orange-50 text-orange-800 ring-1 ring-orange-200" : "bg-blue-50 text-trustworthyBlue"}`}>
                        {s}{!missing && <CheckCircle2 className="inline w-3.5 h-3.5 ml-1 -mt-0.5" aria-label="covered" />}
                      </span>
                    );
                  })}
                </div>
                {gaps.length > 0 && (team.status === "FORMING" || team.status === "ACTIVE") && (
                  <p className="text-sm text-orange-800 mt-3">Still looking for: <strong>{gaps.join(", ")}</strong></p>
                )}
              </div>
            )}
          </Card>

          {team.status !== "FORMING" && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-5">Project journey · week {week} of {totalWeeks}</h2>
              <ol className="grid grid-cols-5 gap-2">
                {stages.map((s, i) => {
                  const done = team.status === "COMPLETED" || i < currentStage;
                  const now = i === currentStage && team.status === "ACTIVE";
                  return (
                    <li key={s.name} className="text-center">
                      <div className={`h-2 rounded-full mb-3 ${done ? "bg-freshGreen" : now ? "bg-energeticOrange" : "bg-slate-200"}`} />
                      <div className="flex justify-center mb-1">
                        {done ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <Circle className={`w-5 h-5 ${now ? "text-energeticOrange" : "text-slate-300"}`} />}
                      </div>
                      <p className={`text-xs sm:text-sm font-medium ${now ? "text-energeticOrange" : "text-slate-700"}`}>{s.name}</p>
                    </li>
                  );
                })}
              </ol>
            </Card>
          )}

          {team.project && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-trustworthyBlue" />
                <h2 className="text-lg font-semibold text-slate-900">Project</h2>
              </div>
              <Link href={`/projects/${team.project.id}`} className="text-xl font-bold text-slate-900 hover:text-trustworthyBlue">{team.project.title}</Link>
              <div className="flex flex-wrap gap-2 mt-2 mb-3">
                <Badge tone={projectTypeLabel[team.project.type]!.tone}>{projectTypeLabel[team.project.type]!.label}</Badge>
                <Badge tone={difficultyLabel[team.project.difficulty]!.tone}>{difficultyLabel[team.project.difficulty]!.label}</Badge>
              </div>
              <p className="text-slate-600 line-clamp-3">{team.project.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {team.project.techStack.map((s) => (
                  <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">{s}</span>
                ))}
              </div>
            </Card>
          )}

          {team.charter && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Team charter</h2>
              <blockquote className="border-l-4 border-accentPurple pl-4 text-slate-700 italic whitespace-pre-line">{team.charter}</blockquote>
            </Card>
          )}

          {showSummary && (
            <Card className="p-6">
              <SummaryCard
                teamId={team.id}
                canGenerate={canGenerateSummary}
                note={summaryNote}
                latest={latestSummary ? { text: latestSummary.text, createdAt: latestSummary.createdAt.toISOString(), checkIns: latestSummary.checkIns } : undefined}
              />
            </Card>
          )}

          {(mentorSignOffs.length > 0 || orgFeedback.length > 0) && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Verified by mentors and partners</h2>
              <ul className="space-y-5">
                {orgFeedback.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <Building2 className="w-5 h-5 text-accentPurple shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-700 whitespace-pre-line">&ldquo;{e.statement}&rdquo;</p>
                      <p className="text-sm text-slate-500 mt-1">{e.author.name ?? "The organisation"}{team.project?.companyName ? `, ${team.project.companyName}` : ""} · brief owner</p>
                    </div>
                  </li>
                ))}
                {mentorSignOffs.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <BadgeCheck className="w-5 h-5 text-trustworthyBlue shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{e.subject?.name ?? "Member"} · {e.role}</p>
                      <p className="text-slate-700 whitespace-pre-line">&ldquo;{e.statement}&rdquo;</p>
                      <p className="text-sm text-slate-500 mt-1">Signed off by <Link href={`/mentors/${e.author.id}`} className="hover:underline">{e.author.name ?? "a mentor"}</Link>{e.author.headline ? `, ${e.author.headline}` : ""}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {(endorsable.length > 0 || canGiveOrgFeedback) && (
            <Card className="p-6 space-y-8">
              {endorsable.length > 0 && (
                <MentorSignOff
                  teamId={team.id}
                  members={endorsable.map((m) => {
                    const mine = mentorSignOffs.find((e) => e.subjectId === m.userId && e.author.id === user!.id);
                    return { userId: m.userId, name: m.user.name ?? "Member", role: m.role, existing: mine ? { role: mine.role, statement: mine.statement } : undefined };
                  })}
                />
              )}
              {canGiveOrgFeedback && <OrgFeedback teamId={team.id} existing={orgFeedback.find((e) => e.author.id === user!.id)?.statement} />}
            </Card>
          )}

          {isMember && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent check-ins</h2>
              {team.checkIns.length === 0 ? (
                <p className="text-slate-500">No check-ins yet. Submit the first one to keep your team aligned.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {team.checkIns.slice(0, 5).map((c) => (
                    <li key={c.id} className="py-4 first:pt-0">
                      <div className="flex items-center justify-between mb-2 text-sm">
                        <span className="font-medium text-slate-900">Week {c.week} · {c.author?.name ?? "A member"}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${checkInHealth[c.healthStatus]?.cls}`}>{checkInHealth[c.healthStatus]?.label}</span>
                      </div>
                      <p className="text-sm text-slate-700"><span className="font-medium">Done:</span> {c.accomplished}</p>
                      <p className="text-sm text-slate-700"><span className="font-medium">Next:</span> {c.nextGoals}</p>
                      {c.blockers && <p className="text-sm text-red-700"><span className="font-medium">Blockers:</span> {c.blockers}</p>}
                      <p className="text-xs text-slate-400 mt-1"><LocalTime date={c.createdAt} withTime={false} /></p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {insider && user && (
            <Card className="p-6">
              <TeamFeed teamId={team.id} userId={user.id} canModerate={isManager || user.role === "ADMIN"} items={activity.map((a) => ({ ...a, at: a.at.toISOString() }))} />
            </Card>
          )}

          {mates.length > 0 && (
            <Card className="p-6">
              <GiveFeedback teamId={team.id} mates={mates} asMentor={isTeamMentor && !isMember} />
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          {canSeeHealth && !isMember && team.status === "ACTIVE" && (
            <Card className="p-6">
              <HealthPanel health={health} audience="mentor" />
            </Card>
          )}
          {team.demoDayEntries.length > 0 && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-2"><Presentation className="w-5 h-5 text-energeticOrange" /><h2 className="font-semibold text-slate-900">Demo day</h2></div>
              {team.demoDayEntries.map((d) => (
                <p key={d.id} className="text-sm text-slate-700">
                  {d.demoDay.startsAt > new Date() ? "Presenting at" : "Presented at"}{" "}
                  <Link href="/demo-day" className="font-medium text-trustworthyBlue hover:underline">{d.demoDay.title}</Link> · <LocalTime date={d.demoDay.startsAt} withTime={false} />
                </p>
              ))}
            </Card>
          )}
          {upcomingDays.length > 0 && (
            <Card className="p-6">
              <DemoDaySignup
                teamId={team.id}
                days={upcomingDays.map((d) => {
                  const entry = team.demoDayEntries.find((x) => x.demoDayId === d.id);
                  return { id: d.id, title: d.title, startsAt: d.startsAt.toISOString(), entry: entry ? { summary: entry.summary, demoUrl: entry.demoUrl, videoUrl: entry.videoUrl } : undefined };
                })}
              />
            </Card>
          )}
          <Card className="p-6">
            {isMember ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">You&apos;re on this team.</p>
                {team.status !== "COMPLETED" && team.status !== "ARCHIVED" && <CheckInButton teamId={team.id} week={week} />}
                {team.status === "ACTIVE" && <HealthPanel health={health} audience="member" />}
                {user && user.id !== team.creatorId && <LeaveTeamButton teamId={team.id} userId={user.id} />}
              </div>
            ) : isTeamMentor ? (
              <p className="text-slate-600">You mentor this team. You get its health alerts and can sign off members&apos; work on this page.</p>
            ) : team.status === "FORMING" || team.status === "ACTIVE" ? (
              spots > 0 ? (
                <>
                  <h2 className="text-lg font-semibold text-slate-900 mb-1">Join this team</h2>
                  <p className="text-sm text-slate-600 mb-4">{spots} spot{spots === 1 ? "" : "s"} open</p>
                  <JoinTeamForm teamId={team.id} signedIn={!!user} hasPendingApplication={!!pendingApplication} />
                </>
              ) : (
                <p className="text-slate-600">This team is full right now.</p>
              )
            ) : (
              <p className="text-slate-600">This team is no longer recruiting.</p>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Members</h2>
            <ul className="space-y-4">
              {team.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <Avatar name={m.user.name ?? "Member"} image={m.user.image} />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{m.user.name ?? "Member"}{user?.id === m.userId && <span className="text-slate-400 font-normal"> (you)</span>}</p>
                    <p className="text-sm text-slate-500 truncate">{m.role}</p>
                    {verifiedBy(m.userId).length > 0 && (
                      <p className="text-xs text-trustworthyBlue font-medium flex items-center gap-1 mt-0.5"><BadgeCheck className="w-3.5 h-3.5" /> Verified by a mentor</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          {!isMember && <div className="px-1"><ReportButton targetType="team" targetId={team.id} label="Report this team" signedIn={!!user} /></div>}
        </aside>
      </div>
    </PageShell>
  );
}
