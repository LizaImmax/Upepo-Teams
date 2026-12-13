import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/PageShell";
import { TeamForm } from "@/components/forms/TeamForm";

export const metadata = { title: "Create a team · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function CreateTeamPage({ searchParams }: { searchParams: { projectId?: string } }) {
  const projects = await prisma.project.findMany({
    where: { isActive: true },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });
  return (
    <PageShell title="Create your team" subtitle="Define what you'll build and who you need. You'll be the team lead." back={{ href: "/teams", label: "Back to teams" }} width="medium">
      <TeamForm projects={projects} initial={{ projectId: searchParams.projectId }} />
    </PageShell>
  );
}
