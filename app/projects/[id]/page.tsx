import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Users, Pencil, Building2, BookOpen, Trophy, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { Badge } from "@/components/ui/Badge";
import { projectTypeLabel, difficultyLabel, teamStatusLabel } from "@/lib/format";
import { ReportButton } from "@/components/moderation/ReportButton";

export const dynamic = "force-dynamic";

const journey = [
  { stage: "Learning", weeks: "Week 1", text: "Ramp up on the stack and the problem space together." },
  { stage: "Planning", weeks: "Week 2", text: "Agree on scope, roles, milestones and a team charter." },
  { stage: "Execution", weeks: "Weeks 3–8", text: "Build in sprints with weekly check-ins and mentor sessions." },
  { stage: "Reflection", weeks: "Week 9", text: "Retrospective, peer feedback and portfolio write-ups." },
  { stage: "Showcase", weeks: "Week 10", text: "Demo what you shipped to mentors, employers and the community." },
];

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const p = await prisma.project.findFirst({ where: { id: params.id, hiddenAt: null }, select: { title: true, description: true } });
  if (!p) return { title: "Project not found · Upepo Teams" };
  const description = p.description.slice(0, 160);
  return { title: `${p.title} · Upepo Teams`, description, openGraph: { title: p.title, description } };
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true } },
      teams: {
        where: { status: { not: "ARCHIVED" } },
        select: { id: true, name: true, status: true, maxMembers: true, _count: { select: { members: { where: { status: "ACTIVE" } } } } },
      },
    },
  });
  const user = await getSessionUser();
  if (!project || (!project.isActive && !project.teams.length)) notFound();
  if (project.hiddenAt && user?.role !== "ADMIN" && user?.id !== project.creatorId) notFound();

  const canEdit = !!user && (user.id === project.creatorId || user.role === "ADMIN");
  const recruiting = project.teams.filter((t) => t.status === "FORMING" && t._count.members < t.maxMembers);

  return (
    <PageShell
      title={project.title}
      back={{ href: "/projects", label: "All projects" }}
      actions={
        canEdit ? (
          <Link href={`/projects/${project.id}/edit`} className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">
            <Pencil className="w-4 h-4" /> Edit
          </Link>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-3 -mt-4 mb-8 text-sm text-slate-600">
        <Badge tone={projectTypeLabel[project.type]!.tone}>{projectTypeLabel[project.type]!.label}</Badge>
        <Badge tone={difficultyLabel[project.difficulty]!.tone}>{difficultyLabel[project.difficulty]!.label}</Badge>
        {!project.isActive && <Badge tone="gray">Archived</Badge>}
        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {project.estimatedWeeks} weeks</span>
        {project.companyName && <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> {project.companyName}</span>}
        <span>Proposed by {project.creator.name ?? "a member"}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Overview</h2>
            <p className="text-slate-700 whitespace-pre-line">{project.description}</p>
          </Card>

          <div className="grid sm:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold text-slate-900 mb-3">Tech stack</h3>
              <div className="flex flex-wrap gap-2">
                {project.techStack.length ? project.techStack.map((s) => (
                  <span key={s} className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-sm font-medium">{s}</span>
                )) : <p className="text-sm text-slate-500">Team&apos;s choice</p>}
              </div>
            </Card>
            <Card className="p-6">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> You&apos;ll learn</h3>
              <div className="flex flex-wrap gap-2">
                {project.skillsToLearn.length ? project.skillsToLearn.map((s) => (
                  <span key={s} className="px-3 py-1 bg-purple-50 text-accentPurple rounded-full text-sm font-medium">{s}</span>
                )) : <p className="text-sm text-slate-500">Collaboration, delivery and the tech above</p>}
              </div>
            </Card>
          </div>

          {project.successMetrics && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2"><Trophy className="w-5 h-5 text-energeticOrange" /> What success looks like</h2>
              <p className="text-slate-700 whitespace-pre-line">{project.successMetrics}</p>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">How it runs</h2>
            <p className="text-sm text-slate-500 mb-5">Every Upepo project follows the same five-stage journey{project.estimatedWeeks !== 10 && `, scaled to ${project.estimatedWeeks} weeks`}.</p>
            <ol className="relative border-l-2 border-slate-200 ml-2 space-y-6">
              {journey.map((j) => (
                <li key={j.stage} className="pl-6 relative">
                  <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-2 border-trustworthyBlue" />
                  <p className="font-semibold text-slate-900">{j.stage} <span className="font-normal text-slate-500 text-sm">· {j.weeks}</span></p>
                  <p className="text-slate-600 text-sm">{j.text}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Work on this project</h2>
            <p className="text-sm text-slate-600 mb-4">
              {recruiting.length ? `${recruiting.length} team${recruiting.length === 1 ? " is" : "s are"} recruiting.` : "No team is recruiting yet. Start one!"}
            </p>
            {project.isActive && (
              <Link href={`/teams/create?projectId=${project.id}`} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
                <Plus className="w-4 h-4" /> Start a team
              </Link>
            )}
          </Card>
          {project.teams.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Teams</h2>
              <ul className="space-y-3">
                {project.teams.map((t) => (
                  <li key={t.id}>
                    <Link href={`/teams/${t.id}`} className="flex items-center justify-between gap-3 p-3 -m-1 rounded-lg hover:bg-slate-50">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{t.name}</p>
                        <p className="text-sm text-slate-500 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {t._count.members}/{t.maxMembers}</p>
                      </div>
                      <Badge tone={teamStatusLabel[t.status]!.tone}>{teamStatusLabel[t.status]!.label}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {user?.id !== project.creatorId && (
            <div className="px-1">
              <ReportButton targetType="brief" targetId={project.id} label="Report this project" signedIn={!!user} />
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
