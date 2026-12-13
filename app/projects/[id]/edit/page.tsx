import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { ProjectForm } from "@/components/forms/ProjectForm";

export const metadata = { title: "Edit project · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/projects/${params.id}/edit`);
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) notFound();
  if (project.creatorId !== user.id && user.role !== "ADMIN") redirect(`/projects/${project.id}`);

  return (
    <PageShell title="Edit project" back={{ href: `/projects/${project.id}`, label: "Back to project" }} width="medium">
      <ProjectForm projectId={project.id} initial={project} />
    </PageShell>
  );
}
