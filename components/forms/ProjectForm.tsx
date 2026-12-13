"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ErrorBox, FormSection, Select, SubmitButton, TextArea, TextInput, useApi } from "./fields";
import { Card } from "../PageShell";
import { projectTypeLabel, difficultyLabel } from "@/lib/format";

export type ProjectFormValues = {
  title: string;
  description: string;
  type: string;
  difficulty: string;
  techStack: string[];
  skillsToLearn: string[];
  estimatedWeeks: number;
  companyName: string | null;
  successMetrics: string | null;
};

export function ProjectForm({ projectId, initial }: { projectId?: string; initial?: Partial<ProjectFormValues> }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [v, setV] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    type: initial?.type ?? "COMMUNITY_PROPOSED",
    difficulty: initial?.difficulty ?? "INTERMEDIATE",
    techStack: (initial?.techStack ?? []).join(", "),
    skillsToLearn: (initial?.skillsToLearn ?? []).join(", "),
    estimatedWeeks: String(initial?.estimatedWeeks ?? 10),
    companyName: initial?.companyName ?? "",
    successMetrics: initial?.successMetrics ?? "",
  });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((p) => ({ ...p, [e.target.name]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      ...v,
      estimatedWeeks: Number(v.estimatedWeeks),
      companyName: v.type === "COMPANY_SPONSORED" ? v.companyName || null : null,
      successMetrics: v.successMetrics || null,
    };
    const res = await call<{ project: { id: string } }>(projectId ? `/api/projects/${projectId}` : "/api/projects", projectId ? "PUT" : "POST", body);
    if (res) {
      router.push(`/projects/${res.project.id}`);
      router.refresh();
    }
  }

  async function onArchive() {
    if (!projectId || !confirm("Archive this project? It will be hidden from the marketplace.")) return;
    const res = await call(`/api/projects/${projectId}`, "DELETE");
    if (res) {
      router.push("/projects");
      router.refresh();
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={onSubmit} className="space-y-8">
        <ErrorBox message={error} />
        <FormSection title="Overview">
          <TextInput label="Project title" name="title" value={v.title} onChange={set} required minLength={5} maxLength={120} placeholder="e.g. Community Health Worker Scheduling App" />
          <TextArea label="Description" name="description" value={v.description} onChange={set} required minLength={20} rows={6} placeholder="What problem does it solve? Who is it for? What does done look like?" />
          <div className="grid sm:grid-cols-3 gap-4">
            <Select label="Type" name="type" value={v.type} onChange={set} options={Object.entries(projectTypeLabel).map(([value, { label }]) => ({ value, label }))} />
            <Select label="Difficulty" name="difficulty" value={v.difficulty} onChange={set} options={Object.entries(difficultyLabel).map(([value, { label }]) => ({ value, label }))} />
            <TextInput label="Duration (weeks)" name="estimatedWeeks" type="number" min={1} max={52} value={v.estimatedWeeks} onChange={set} />
          </div>
          {v.type === "COMPANY_SPONSORED" && <TextInput label="Company name" name="companyName" value={v.companyName} onChange={set} />}
        </FormSection>
        <FormSection title="Skills">
          <TextInput label="Tech stack" name="techStack" value={v.techStack} onChange={set} placeholder="Next.js, PostgreSQL, Tailwind" hint="Comma-separated" />
          <TextInput label="Skills participants will learn" name="skillsToLearn" value={v.skillsToLearn} onChange={set} placeholder="API design, testing, agile delivery" hint="Comma-separated" />
          <TextArea label="Success metrics (optional)" name="successMetrics" value={v.successMetrics} onChange={set} rows={3} placeholder="e.g. Deployed MVP used by 20 real users" />
        </FormSection>
        <div className="flex flex-wrap gap-3 pt-6 border-t border-slate-100">
          <SubmitButton loading={loading}>{projectId ? "Save changes" : "Publish project"}</SubmitButton>
          <Link href={projectId ? `/projects/${projectId}` : "/projects"} className="px-6 py-3 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          {projectId && (
            <button type="button" onClick={onArchive} disabled={loading} className="ml-auto px-6 py-3 text-red-700 font-semibold rounded-lg hover:bg-red-50">
              Archive project
            </button>
          )}
        </div>
      </form>
    </Card>
  );
}
