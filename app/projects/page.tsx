import Link from "next/link";
import { FolderKanban, Plus, Clock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { projectTypeLabel, difficultyLabel } from "@/lib/format";
import type { Prisma, ProjectType, ProjectDifficulty } from "@prisma/client";

export const metadata = { title: "Projects · Upepo Teams", description: "Project ideas and briefs your team can build." };

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: { q?: string; type?: string; difficulty?: string } }) {
  const q = searchParams.q?.trim();
  const type = searchParams.type && searchParams.type in projectTypeLabel ? (searchParams.type as ProjectType) : undefined;
  const difficulty = searchParams.difficulty && searchParams.difficulty in difficultyLabel ? (searchParams.difficulty as ProjectDifficulty) : undefined;

  const where: Prisma.ProjectWhereInput = {
    isActive: true,
    hiddenAt: null,
    ...(type && { type }),
    ...(difficulty && { difficulty }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { techStack: { hasSome: [q, q.toLowerCase(), q[0]!.toUpperCase() + q.slice(1)] } },
      ],
    }),
  };

  const [projects, counts] = await Promise.all([
    prisma.project.findMany({
      where,
      include: { _count: { select: { teams: true } } },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.project.groupBy({ by: ["type"], where: { isActive: true }, _count: true }),
  ]);
  const countFor = (t: string) => counts.find((c) => c.type === t)?._count ?? 0;

  return (
    <PageShell
      title="Real projects, real impact"
      subtitle="Every project is a chance to build your portfolio, land a job, or launch your own venture."
      actions={
        <Link href="/projects/create" className="inline-flex items-center gap-2 px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800 transition">
          <Plus className="w-4 h-4" /> Propose project
        </Link>
      }
    >
      <div className="flex flex-wrap gap-2 mb-6">
        <Link href="/projects" className={`px-4 py-1.5 rounded-full text-sm font-medium border ${!type ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
          All
        </Link>
        {Object.entries(projectTypeLabel).map(([key, { label }]) => (
          <Link
            key={key}
            href={`/projects?type=${key}`}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border ${type === key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}
          >
            {label} <span className={type === key ? "text-slate-300" : "text-slate-600"}>({countFor(key)})</span>
          </Link>
        ))}
      </div>

      <SearchBar
        placeholder="Search projects by title or technology"
        q={q}
        filters={[
          { name: "type", value: type, options: [{ value: "", label: "All types" }, ...Object.entries(projectTypeLabel).map(([value, { label }]) => ({ value, label }))] },
          { name: "difficulty", value: difficulty, options: [{ value: "", label: "Any difficulty" }, ...Object.entries(difficultyLabel).map(([value, { label }]) => ({ value, label }))] },
        ]}
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={q || type || difficulty ? "No projects match those filters" : "No projects yet"}
          body="Have a real problem worth solving? Propose it and a team can pick it up."
          action={{ href: "/projects/create", label: "Propose a project" }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="group bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-trustworthyBlue/50 transition flex flex-col">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge tone={projectTypeLabel[p.type]!.tone}>{projectTypeLabel[p.type]!.label}</Badge>
                <Badge tone={difficultyLabel[p.difficulty]!.tone}>{difficultyLabel[p.difficulty]!.label}</Badge>
              </div>
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-trustworthyBlue transition mb-2">{p.title}</h2>
              {p.companyName && <p className="text-sm text-slate-500 -mt-1 mb-2">for {p.companyName}</p>}
              <p className="text-slate-600 text-sm line-clamp-3 mb-4">{p.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {p.techStack.slice(0, 5).map((s) => (
                  <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">{s}</span>
                ))}
              </div>
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {p.estimatedWeeks} weeks</span>
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {p._count.teams} team{p._count.teams === 1 ? "" : "s"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
