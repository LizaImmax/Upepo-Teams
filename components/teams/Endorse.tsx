"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, MessageSquareQuote, Presentation } from "lucide-react";
import { ErrorBox, Select, SubmitButton, TextArea, TextInput, useApi } from "../forms/fields";

type Member = { userId: string; name: string; role: string; existing?: { role: string | null; statement: string } };

/** Mentor sign-off: confirm a member's role and say what they did. */
export function MentorSignOff({ teamId, members }: { teamId: string; members: Member[] }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [subjectId, setSubjectId] = useState(members[0]?.userId ?? "");
  const current = members.find((m) => m.userId === subjectId);
  const [v, setV] = useState({ role: current?.existing?.role ?? current?.role ?? "", statement: current?.existing?.statement ?? "" });
  const [saved, setSaved] = useState("");

  const pick = (id: string) => {
    const m = members.find((x) => x.userId === id);
    setSubjectId(id);
    setSaved("");
    setV({ role: m?.existing?.role ?? m?.role ?? "", statement: m?.existing?.statement ?? "" });
  };

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call(`/api/teams/${teamId}/endorsements`, "POST", { kind: "mentor", subjectId, ...v })) {
          setSaved(current?.name ?? "them");
          router.refresh();
        }
      }}
    >
      <div className="flex items-center gap-2">
        <BadgeCheck className="w-5 h-5 text-trustworthyBlue" />
        <h3 className="font-semibold text-slate-900">Sign off a member&apos;s work</h3>
      </div>
      <p className="text-sm text-slate-600">Your sign-off appears as <strong>verified by a mentor</strong> on their public portfolio. Only confirm what you&apos;ve seen.</p>
      <ErrorBox message={error} />
      {saved && <p role="status" className="p-3 rounded-lg bg-green-50 text-green-800 text-sm">Signed off {saved}&apos;s work.</p>}
      <Select label="Member" name="subjectId" value={subjectId} onChange={(e) => pick(e.target.value)} options={members.map((m) => ({ value: m.userId, label: `${m.name}${m.existing ? " (signed off)" : ""}` }))} />
      <TextInput label="Role they played" name="role" required minLength={2} value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })} />
      <TextArea label="What they did well" name="statement" required minLength={20} rows={4} value={v.statement} onChange={(e) => setV({ ...v, statement: e.target.value })} placeholder="e.g. Owned the M-Pesa payment flow end to end, unblocked teammates in code review and presented the demo." />
      <SubmitButton loading={loading}>{current?.existing ? "Update sign-off" : "Sign off"}</SubmitButton>
    </form>
  );
}

/** Feedback from the organisation that posted the team's brief. */
export function OrgFeedback({ teamId, existing }: { teamId: string; existing?: string }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [statement, setStatement] = useState(existing ?? "");
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call(`/api/teams/${teamId}/endorsements`, "POST", { kind: "organisation", statement })) {
          setSaved(true);
          router.refresh();
        }
      }}
    >
      <div className="flex items-center gap-2">
        <MessageSquareQuote className="w-5 h-5 text-accentPurple" />
        <h3 className="font-semibold text-slate-900">Your feedback as the brief&apos;s organisation</h3>
      </div>
      <p className="text-sm text-slate-600">Shown on the team page and on each member&apos;s verified record.</p>
      <ErrorBox message={error} />
      {saved && <p role="status" className="p-3 rounded-lg bg-green-50 text-green-800 text-sm">Thanks, your feedback is saved.</p>}
      <TextArea label="How did the team do?" name="statement" required minLength={20} rows={4} value={statement} onChange={(e) => { setSaved(false); setStatement(e.target.value); }} placeholder="What they delivered, what you'll use, and how they worked with you." />
      <SubmitButton loading={loading}>{existing ? "Update feedback" : "Share feedback"}</SubmitButton>
    </form>
  );
}

type Day = { id: string; title: string; startsAt: string; entry?: { summary: string; demoUrl: string | null; videoUrl: string | null } };

/** Team leads put the team on an upcoming demo day line-up. */
export function DemoDaySignup({ teamId, days }: { teamId: string; days: Day[] }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [dayId, setDayId] = useState(days.find((d) => d.entry)?.id ?? days[0]?.id ?? "");
  const day = days.find((d) => d.id === dayId);
  const [v, setV] = useState({ summary: day?.entry?.summary ?? "", demoUrl: day?.entry?.demoUrl ?? "", videoUrl: day?.entry?.videoUrl ?? "" });
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call(`/api/demo-days/${dayId}/entries`, "POST", { teamId, ...v })) {
          setSaved(true);
          router.refresh();
        }
      }}
    >
      <div className="flex items-center gap-2">
        <Presentation className="w-5 h-5 text-energeticOrange" />
        <h3 className="font-semibold text-slate-900">Present at demo day</h3>
      </div>
      <ErrorBox message={error} />
      {saved && <p role="status" className="p-3 rounded-lg bg-green-50 text-green-800 text-sm">You&apos;re on the line-up.</p>}
      {days.length > 1 && (
        <Select label="Demo day" name="dayId" value={dayId} onChange={(e) => {
          const d = days.find((x) => x.id === e.target.value);
          setDayId(e.target.value);
          setSaved(false);
          // Load an existing entry for that day; otherwise keep what was typed.
          if (d?.entry) setV({ summary: d.entry.summary, demoUrl: d.entry.demoUrl ?? "", videoUrl: d.entry.videoUrl ?? "" });
        }} options={days.map((d) => ({ value: d.id, label: `${d.title} · ${new Date(d.startsAt).toLocaleDateString()}` }))} />
      )}
      {days.length === 1 && <p className="text-sm text-slate-600">{days[0]!.title} · {new Date(days[0]!.startsAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</p>}
      <TextArea label="What you built" name="summary" required minLength={20} rows={3} value={v.summary} onChange={(e) => setV({ ...v, summary: e.target.value })} />
      <TextInput label="Live demo link" name="demoUrl" type="url" value={v.demoUrl} onChange={(e) => setV({ ...v, demoUrl: e.target.value })} />
      <TextInput label="Video link (optional)" name="videoUrl" type="url" value={v.videoUrl} onChange={(e) => setV({ ...v, videoUrl: e.target.value })} hint="A 2–3 minute recording helps people on slow connections." />
      <SubmitButton loading={loading}>{day?.entry ? "Update entry" : "Join the line-up"}</SubmitButton>
    </form>
  );
}
