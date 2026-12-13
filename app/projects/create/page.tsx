import { PageShell } from "@/components/PageShell";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { projectTypes } from "@/lib/validation";

export const metadata = { title: "Post a project · Upepo Teams" };

export default function CreateProjectPage({ searchParams }: { searchParams: { type?: string } }) {
  const type = projectTypes.find((t) => t === searchParams.type);
  const isBrief = type === "COMPANY_SPONSORED";
  return (
    <PageShell
      title={isBrief ? "Post a brief" : "Propose a project"}
      subtitle={
        isBrief
          ? "Describe a real problem your organisation has, sized for 4–6 weeks. A team and mentor will take it on and present at demo day."
          : "Real problems make the best learning. Describe what a team should build."
      }
      back={isBrief ? { href: "/briefs", label: "Back to briefs" } : { href: "/projects", label: "Back to projects" }}
      width="medium"
    >
      <ProjectForm initial={type ? { type, ...(isBrief && { estimatedWeeks: 6 }) } : undefined} />
    </PageShell>
  );
}
