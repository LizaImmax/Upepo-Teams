"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ErrorBox, FormSection, Select, SubmitButton, TextArea, TextInput, useApi } from "./fields";
import { Card } from "../PageShell";

export type TeamFormValues = {
  name: string;
  description: string;
  charter: string;
  maxMembers: number;
  requiredSkills: string[];
  preferredTimezone: string;
  projectId: string;
  status?: string;
  aiSummaries?: boolean;
};

const timezones = [
  "Any timezone (async-friendly)",
  "UTC-8 (Pacific)",
  "UTC-5 (Eastern)",
  "UTC+0 (GMT)",
  "UTC+1 (West Africa / Central Europe)",
  "UTC+2 (South/Central Africa)",
  "UTC+3 (East Africa)",
  "UTC+5:30 (India)",
  "UTC+8 (Singapore)",
];

export function TeamForm({
  teamId,
  initial,
  projects,
}: {
  teamId?: string;
  initial?: Partial<TeamFormValues>;
  projects: { id: string; title: string }[];
}) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [v, setV] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    charter: initial?.charter ?? "",
    maxMembers: String(initial?.maxMembers ?? 6),
    requiredSkills: (initial?.requiredSkills ?? []).join(", "),
    preferredTimezone: initial?.preferredTimezone || timezones[0],
    projectId: initial?.projectId ?? "",
    status: initial?.status ?? "FORMING",
    aiSummaries: initial?.aiSummaries ?? false,
  });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((p) => ({ ...p, [e.target.name]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      name: v.name,
      description: v.description,
      charter: v.charter || null,
      maxMembers: Number(v.maxMembers),
      requiredSkills: v.requiredSkills,
      preferredTimezone: v.preferredTimezone,
      projectId: v.projectId || null,
      ...(teamId && { status: v.status, aiSummaries: v.aiSummaries }),
    };
    const res = await call<{ team: { id: string } }>(teamId ? `/api/teams/${teamId}` : "/api/teams", teamId ? "PUT" : "POST", body);
    if (res) {
      router.push(`/teams/${res.team.id}`);
      router.refresh();
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={onSubmit} className="space-y-8">
        <ErrorBox message={error} />
        <FormSection title="Team basics">
          <TextInput label="Team name" name="name" value={v.name} onChange={set} required minLength={3} maxLength={80} placeholder="e.g. Cloud Infrastructure Squad" />
          <TextArea label="What will your team build?" name="description" value={v.description} onChange={set} required minLength={10} rows={4} placeholder="Describe the goal, who it helps, and what you'll ship." />
          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Team size"
              name="maxMembers"
              value={v.maxMembers}
              onChange={set}
              options={[3, 4, 5, 6, 8, 10, 12].map((n) => ({ value: String(n), label: `${n} members` }))}
            />
            {teamId && (
              <Select
                label="Status"
                name="status"
                value={v.status}
                onChange={set}
                options={[
                  { value: "FORMING", label: "Recruiting" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "COMPLETED", label: "Completed" },
                  { value: "ARCHIVED", label: "Archived" },
                ]}
              />
            )}
          </div>
        </FormSection>

        <FormSection title="Project">
          <Select
            label="Project from the marketplace"
            name="projectId"
            value={v.projectId}
            onChange={set}
            hint="Optional. You can link a project later."
            options={[{ value: "", label: "No project yet / proposing our own" }, ...projects.map((p) => ({ value: p.id, label: p.title }))]}
          />
          <p className="text-sm text-slate-500">
            Don&apos;t see a fit? <Link href="/projects/create" className="text-trustworthyBlue hover:underline">Propose a project</Link>.
          </p>
        </FormSection>

        <FormSection title="Skills & timezone">
          <TextInput label="Skills you're looking for" name="requiredSkills" value={v.requiredSkills} onChange={set} placeholder="React, Node.js, PostgreSQL" hint="Comma-separated" />
          <Select label="Preferred timezone" name="preferredTimezone" value={v.preferredTimezone} onChange={set} options={timezones.map((t) => ({ value: t, label: t }))} />
        </FormSection>

        <FormSection title="Team charter (optional)">
          <TextArea label="Your team's values and working agreements" name="charter" value={v.charter} onChange={set} rows={4} placeholder="We value clear communication, show up to standups, and celebrate wins together…" />
        </FormSection>

        {teamId && (
          <FormSection title="AI summaries for mentors">
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input type="checkbox" checked={v.aiSummaries} onChange={(e) => setV((p) => ({ ...p, aiSummaries: e.target.checked }))} className="w-4 h-4 mt-0.5 rounded border-slate-300" />
              <span>
                Let this team&apos;s mentors get an AI summary of the last two weeks of check-ins.
                <span className="block text-slate-500 mt-1">Check-ins are sent to Anthropic&apos;s Claude to write the summary, with first names only. Talk to your team before turning this on.</span>
              </span>
            </label>
          </FormSection>
        )}

        <div className="flex gap-3 pt-6 border-t border-slate-100">
          <SubmitButton loading={loading} loadingText={teamId ? "Saving…" : "Creating…"}>
            {teamId ? "Save changes" : "Create team"}
          </SubmitButton>
          <Link href={teamId ? `/teams/${teamId}` : "/teams"} className="px-6 py-3 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
        </div>
      </form>
    </Card>
  );
}
