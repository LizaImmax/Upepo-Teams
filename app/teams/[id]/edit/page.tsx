import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { TeamForm } from "@/components/forms/TeamForm";
import { canManageTeam } from "@/lib/teams";

export const metadata = { title: "Edit team · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function EditTeamPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/teams/${params.id}/edit`);
  const team = await prisma.team.findUnique({ where: { id: params.id } });
  if (!team) notFound();
  if (!(await canManageTeam(team, user))) redirect(`/teams/${team.id}`);

  const projects = await prisma.project.findMany({ where: { isActive: true }, select: { id: true, title: true }, orderBy: { title: "asc" } });
  return (
    <PageShell title="Edit team" back={{ href: `/teams/${team.id}`, label: "Back to team" }} width="medium">
      <TeamForm
        teamId={team.id}
        projects={projects}
        initial={{
          name: team.name,
          description: team.description,
          charter: team.charter ?? "",
          maxMembers: team.maxMembers,
          requiredSkills: team.requiredSkills,
          preferredTimezone: team.preferredTimezone ?? "",
          projectId: team.projectId ?? "",
          status: team.status,
          aiSummaries: team.aiSummaries,
        }}
      />
    </PageShell>
  );
}
