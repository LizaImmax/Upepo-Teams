import Link from "next/link";
import { Users, Plus, Globe2, Sparkles } from "lucide-react";
import { getSessionUser } from "@/lib/session";
import { matchTeam } from "@/lib/matching";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { teamStatusLabel, projectTypeLabel, difficultyLabel } from "@/lib/format";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Browse teams · Upepo Teams", description: "Find a team that needs your skills and build a real project with a mentor." };

export const dynamic = "force-dynamic";

export default async function TeamsPage({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const q = searchParams.q?.trim();
  const status = searchParams.status && searchParams.status in teamStatusLabel ? searchParams.status : undefined;

  const where: Prisma.TeamWhereInput = {
    status: status ? (status as Prisma.EnumTeamStatusFilter["equals"]) : { in: ["FORMING", "ACTIVE"] },
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { requiredSkills: { hasSome: [q, q.toLowerCase(), q[0]!.toUpperCase() + q.slice(1)] } },
      ],
    }),
  };

  const teams = await prisma.team.findMany({
    where,
    include: {
      project: { select: { title: true, type: true, difficulty: true } },
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 60,
  });

  const recommended = q || status ? [] : await recommendTeams();

  return (
    <PageShell
      title="Find or start your team"
      subtitle="Join a team that matches your interests, or start your own and invite others to build something meaningful together."
      actions={
        <Link href="/teams/create" className="inline-flex items-center gap-2 px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600 transition">
          <Plus className="w-4 h-4" /> Create team
        </Link>
      }
    >
      <SearchBar
        placeholder="Search teams by name, goal or skill"
        q={q}
        filters={[
          {
            name: "status",
            value: status,
            options: [{ value: "", label: "Recruiting & active" }, ...Object.entries(teamStatusLabel).map(([value, { label }]) => ({ value, label }))],
          },
        ]}
      />

      {recommended.length > 0 && (
        <section className="mb-10" aria-labelledby="for-you">
          <h2 id="for-you" className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-4">
            <Sparkles className="w-5 h-5 text-energeticOrange" /> Suggested for you
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {recommended.map(({ team, match }) => (
              <Link key={team.id} href={`/teams/${team.id}`} className="block rounded-xl border-2 border-energeticOrange/30 bg-orange-50/40 p-5 hover:border-energeticOrange transition">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-slate-900">{team.name}</p>
                  <span className="text-xs font-semibold text-energeticOrange whitespace-nowrap">{match.score}% fit</span>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {match.reasons.slice(0, 2).map((r) => <li key={r}>• {r}</li>)}
                </ul>
              </Link>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">Based on the skills, interests, timezone and hours in <Link href="/settings/profile" className="underline">your profile</Link>.</p>
        </section>
      )}

      {teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title={q ? "No teams match your search" : "No teams yet"}
          body={q ? "Try a different keyword, or start a team around it." : "Be the first: start a team and invite collaborators."}
          action={{ href: "/teams/create", label: "Start a team" }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((t) => {
            const spots = t.maxMembers - t._count.members;
            const st = teamStatusLabel[t.status]!;
            return (
              <Link
                key={t.id}
                href={`/teams/${t.id}`}
                className="group bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-trustworthyBlue/50 transition flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-trustworthyBlue transition">{t.name}</h2>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </div>
                <p className="text-slate-600 text-sm line-clamp-3 mb-4">{t.description}</p>
                {t.project && (
                  <div className="text-sm bg-slate-50 rounded-lg p-3 mb-4">
                    <p className="font-medium text-slate-800 line-clamp-1">{t.project.title}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge tone={projectTypeLabel[t.project.type]!.tone}>{projectTypeLabel[t.project.type]!.label}</Badge>
                      <Badge tone={difficultyLabel[t.project.difficulty]!.tone}>{difficultyLabel[t.project.difficulty]!.label}</Badge>
                    </div>
                  </div>
                )}
                {t.requiredSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {t.requiredSkills.slice(0, 5).map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-blue-50 text-trustworthyBlue rounded text-xs font-medium">{s}</span>
                    ))}
                  </div>
                )}
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> {t._count.members}/{t.maxMembers} members
                  </span>
                  {t.status === "FORMING" && spots > 0 ? (
                    <span className="font-semibold text-freshGreen brightness-75">{spots} spot{spots === 1 ? "" : "s"} open</span>
                  ) : t.preferredTimezone ? (
                    <span className="flex items-center gap-1 truncate max-w-[50%]"><Globe2 className="w-4 h-4" />{t.preferredTimezone.split(" ")[0]}</span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}

/** Top 3 open teams for the signed-in member, favouring teams missing their skills. */
async function recommendTeams() {
  const viewer = await getSessionUser();
  if (!viewer || viewer.role === "MENTOR") return [];
  const me = await prisma.user.findUnique({
    where: { id: viewer.id },
    select: { skills: true, interests: true, timezone: true, hoursPerWeek: true },
  });
  if (!me || (me.skills.length === 0 && me.interests.length === 0)) return [];

  const candidates = await prisma.team.findMany({
    where: {
      status: { in: ["FORMING", "ACTIVE"] },
      members: { none: { userId: viewer.id } },
      applications: { none: { userId: viewer.id, status: "pending" } },
    },
    select: {
      id: true, name: true, requiredSkills: true, preferredTimezone: true, maxMembers: true,
      members: { where: { status: "ACTIVE" }, select: { user: { select: { skills: true } } } },
      project: { select: { skillsToLearn: true, techStack: true } },
    },
    take: 200,
  });
  return candidates
    .filter((t) => t.members.length < t.maxMembers)
    .map((team) => ({ team, match: matchTeam(me, team) }))
    .filter((x) => x.match.score >= 40 && x.match.reasons.length > 0)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 3);
}
