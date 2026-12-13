"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ErrorBox, FormSection, Select, SubmitButton, TextArea, TextInput, useApi } from "./fields";
import { Card } from "../PageShell";

export type PortfolioFormValues = {
  title: string;
  description: string;
  problem: string | null;
  solution: string | null;
  results: string | null;
  myRole: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  images: string[];
  techStack: string[];
  skills: string[];
  isPublic: boolean;
  teamId: string | null;
};

export type TeamOption = { id: string; name: string };

export function PortfolioForm({ itemId, initial, teams = [] }: { itemId?: string; initial?: Partial<PortfolioFormValues>; teams?: TeamOption[] }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [v, setV] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    problem: initial?.problem ?? "",
    solution: initial?.solution ?? "",
    results: initial?.results ?? "",
    myRole: initial?.myRole ?? "",
    demoUrl: initial?.demoUrl ?? "",
    githubUrl: initial?.githubUrl ?? "",
    imageUrl: initial?.images?.[0] ?? "",
    techStack: (initial?.techStack ?? []).join(", "),
    skills: (initial?.skills ?? []).join(", "),
    isPublic: initial?.isPublic ?? true,
    teamId: initial?.teamId ?? "",
  });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((p) => ({ ...p, [e.target.name]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await call(itemId ? `/api/portfolio/${itemId}` : "/api/portfolio", itemId ? "PUT" : "POST", v);
    if (res) {
      router.push("/portfolio");
      router.refresh();
    }
  }

  async function onDelete() {
    if (!itemId || !confirm("Delete this portfolio item? This can't be undone.")) return;
    const res = await call(`/api/portfolio/${itemId}`, "DELETE");
    if (res) {
      router.push("/portfolio");
      router.refresh();
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={onSubmit} className="space-y-8">
        <ErrorBox message={error} />
        <FormSection title="Project">
          <TextInput label="Title" name="title" value={v.title} onChange={set} required minLength={3} maxLength={120} />
          <TextArea label="Summary" name="description" value={v.description} onChange={set} required minLength={10} rows={3} placeholder="One or two sentences an employer can skim." />
          <TextInput label="Your role" name="myRole" value={v.myRole} onChange={set} placeholder="e.g. Backend developer" />
        </FormSection>
        {teams.length > 0 && (
          <FormSection title="Verified team work">
            <Select
              label="Built with an Upepo team?"
              name="teamId"
              value={v.teamId}
              onChange={set}
              options={[{ value: "", label: "No, this is a personal project" }, ...teams.map((t) => ({ value: t.id, label: t.name }))]}
              hint="Linking a team shows your weekly check-ins and any mentor sign-off on this project, marked as verified."
            />
          </FormSection>
        )}
        <FormSection title="Case study (Problem → Solution → Impact)">
          <TextArea label="Problem" name="problem" value={v.problem} onChange={set} rows={3} />
          <TextArea label="Solution" name="solution" value={v.solution} onChange={set} rows={3} />
          <TextArea label="Impact / results" name="results" value={v.results} onChange={set} rows={3} placeholder="Numbers help: users, speed-ups, money saved…" />
        </FormSection>
        <FormSection title="Links & skills">
          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput label="Live demo URL" name="demoUrl" type="url" value={v.demoUrl} onChange={set} placeholder="https://" />
            <TextInput label="Code repository URL" name="githubUrl" type="url" value={v.githubUrl} onChange={set} placeholder="https://github.com/…" />
          </div>
          <TextInput label="Cover image URL" name="imageUrl" type="url" value={v.imageUrl} onChange={set} placeholder="https://" />
          <TextInput label="Tech stack" name="techStack" value={v.techStack} onChange={set} hint="Comma-separated" />
          <TextInput label="Skills demonstrated" name="skills" value={v.skills} onChange={set} hint="Comma-separated" />
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" name="isPublic" checked={v.isPublic} onChange={set} className="w-4 h-4 rounded border-slate-300" />
            Show this on my public portfolio
          </label>
        </FormSection>
        <div className="flex flex-wrap gap-3 pt-6 border-t border-slate-100">
          <SubmitButton loading={loading}>{itemId ? "Save changes" : "Add to portfolio"}</SubmitButton>
          <Link href="/portfolio" className="px-6 py-3 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          {itemId && (
            <button type="button" onClick={onDelete} disabled={loading} className="ml-auto px-6 py-3 text-red-700 font-semibold rounded-lg hover:bg-red-50">
              Delete
            </button>
          )}
        </div>
      </form>
    </Card>
  );
}
