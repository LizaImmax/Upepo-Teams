import Link from "next/link";
import { notFound } from "next/navigation";
import { Users, Target, Globe2, Pencil, UserCog, CheckCircle2, Circle, HeartPulse } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { canManageTeam } from "@/lib/teams";
import { PageShell, Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LocalTime } from "@/components/ui/LocalTime";
import { JoinTeamForm, LeaveTeamButton, CheckInButton } from "@/components/teams/TeamActions";
import { teamStatusLabel, projectTypeLabel, difficultyLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

const stages = [
  { name: "Learning", until: 1 },
  { name: "Planning", until: 2 },
  { name: "Execution", until: 8 },
  { name: "Reflection", until: 9 },
  { name: "Showcase", until: 10 },
];

const health = {
  green: { label: "On track", cls: "text-green-700 bg-green-50" },
  yellow: { label: "Some concerns", cls: "text-amber-700 bg-amber-50" },
  red: { label: "Needs help", cls: "text-red-700 bg-red-50" },
} as Record<string, { label: string; cls: string }>;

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
      checkIns: { orderBy: { createdAt: "desc" }, take: 5, include: { author: { select: { name: true } } } },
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
  const latest = team.checkIns[0];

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
                <p className="text-sm font-medium text-slate-500 mb-2">Skills we&apos;re looking for</p>
                <div className="flex flex-wrap gap-2">
                  {team.requiredSkills.map((s) => (
                    <span key={s} className="px-3 py-1 bg-blue-50 text-trustworthyBlue rounded-full text-sm font-medium">{s}</span>
                  ))}
                </div>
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

          {isMember && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent check-ins</h2>
              {team.checkIns.length === 0 ? (
                <p className="text-slate-500">No check-ins yet. Submit the first one to keep your team aligned.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {team.checkIns.map((c) => (
                    <li key={c.id} className="py-4 first:pt-0">
                      <div className="flex items-center justify-between mb-2 text-sm">
                        <span className="font-medium text-slate-900">Week {c.week} · {c.author?.name ?? "A member"}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${health[c.healthStatus]?.cls}`}>{health[c.healthStatus]?.label}</span>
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
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            {isMember ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">You&apos;re on this team.</p>
                {team.status !== "COMPLETED" && team.status !== "ARCHIVED" && <CheckInButton teamId={team.id} week={week} />}
                {latest && (
                  <div className={`flex items-center gap-2 text-sm rounded-lg p-3 ${health[latest.healthStatus]?.cls}`}>
                    <HeartPulse className="w-4 h-4" /> Latest health: {health[latest.healthStatus]?.label}
                  </div>
                )}
                {user && user.id !== team.creatorId && <LeaveTeamButton teamId={team.id} userId={user.id} />}
              </div>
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
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </PageShell>
  );
}
