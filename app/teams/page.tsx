import Link from "next/link";
import { Users, Plus, Globe2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { teamStatusLabel, projectTypeLabel, difficultyLabel } from "@/lib/format";
import type { Prisma } from "@prisma/client";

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
