import { PageShell } from "@/components/PageShell";
import { ProjectForm } from "@/components/forms/ProjectForm";

export default function CreateProjectPage() {
  return (
    <PageShell title="Propose a project" subtitle="Real problems make the best learning. Describe what a team should build." back={{ href: "/projects", label: "Back to projects" }} width="medium">
      <ProjectForm />
    </PageShell>
  );
}
