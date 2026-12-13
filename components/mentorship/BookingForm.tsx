"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Card } from "../PageShell";
import { ErrorBox, Select, SubmitButton, TextArea, TextInput, useApi } from "../forms/fields";
import { type Availability, fitsAvailability, describeAvailability } from "@/lib/availability";

type Busy = { start: number; end: number };

const SLOT_START_HOUR = 7;
const SLOT_END_HOUR = 21;

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingForm({ mentorId, mentorName, teams }: { mentorId: string; mentorName: string; teams: { id: string; name: string }[] }) {
  const router = useRouter();
  const { call, loading, error, setError } = useApi();
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  }, []);
  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d;
  }, []);

  const [date, setDate] = useState(ymd(tomorrow));
  const [slot, setSlot] = useState<string>("");
  const [duration, setDuration] = useState("60");
  const [type, setType] = useState("1-on-1");
  const [teamId, setTeamId] = useState("");
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState<Busy[]>([]);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "your timezone";

  // Load the mentor's busy blocks for the chosen day.
  useEffect(() => {
    const [y, m, d] = date.split("-").map(Number);
    if (!y || !m || !d) return;
    const from = new Date(y, m - 1, d, 0, 0);
    const to = new Date(y, m - 1, d + 1, 0, 0);
    let cancelled = false;
    fetch(`/api/mentors/${mentorId}/busy?from=${from.toISOString()}&to=${to.toISOString()}`)
      .then((r) => (r.ok ? r.json() : { busy: [] }))
      .then((j) => {
        if (!cancelled) setAvailability(j.availability ?? null);
        if (!cancelled) setBusy(j.busy.map((b: { start: string; end: string }) => ({ start: +new Date(b.start), end: +new Date(b.end) })));
      })
      .catch(() => {});
    setSlot("");
    return () => {
      cancelled = true;
    };
  }, [date, mentorId]);

  const slots = useMemo(() => {
    const [y, m, d] = date.split("-").map(Number);
    if (!y || !m || !d) return [];
    const out: { value: string; label: string; disabled: boolean }[] = [];
    const len = Number(duration) * 60_000;
    // With weekly availability set, offer every half hour of the day and keep the ones inside it.
    const [fromH, toH] = availability ? [0, 24] : [SLOT_START_HOUR, SLOT_END_HOUR];
    for (let h = fromH; h < toH; h++) {
      for (const min of [0, 30]) {
        const start = new Date(y, m - 1, d, h, min);
        const s = start.getTime();
        const tooSoon = s - Date.now() < 60 * 60_000;
        const clash = busy.some((b) => b.start < s + len && b.end > s);
        if (availability && !fitsAvailability(availability, start, Number(duration))) continue;
        out.push({
          value: start.toISOString(),
          label: start.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
          disabled: tooSoon || clash,
        });
      }
    }
    return out;
  }, [date, duration, busy, availability]);

  return (
    <Card className="p-6 sm:p-8">
      <form
        className="space-y-8"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!slot) {
            setError("Pick a time slot");
            return;
          }
          const res = await call("/api/sessions", "POST", {
            mentorId,
            scheduledAt: slot,
            duration: Number(duration),
            type: teamId ? "team" : type,
            topic,
            notes: notes || null,
            teamId: teamId || null,
          });
          if (res) {
            router.push("/mentorship/my-mentors?booked=1");
            router.refresh();
          }
        }}
      >
        <ErrorBox message={error} />

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2"><CalendarDays className="w-5 h-5" /> When</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput label="Date" name="date" type="date" required min={ymd(new Date())} max={ymd(maxDate)} value={date} onChange={(e) => setDate(e.target.value)} />
            <Select
              label="Length"
              name="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              options={[
                { value: "30", label: "30 minutes" },
                { value: "45", label: "45 minutes" },
                { value: "60", label: "1 hour" },
                { value: "90", label: "1.5 hours" },
              ]}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">
              Start time <span className="font-normal text-slate-500">({tz})</span>
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2" role="radiogroup" aria-label="Start time">
              {slots.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  role="radio"
                  aria-checked={slot === s.value}
                  disabled={s.disabled}
                  onClick={() => setSlot(s.value)}
                  className={`px-2 py-2 rounded-lg text-sm font-medium border transition ${
                    slot === s.value
                      ? "bg-trustworthyBlue text-white border-trustworthyBlue"
                      : s.disabled
                      ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed line-through"
                      : "bg-white text-slate-700 border-slate-300 hover:border-trustworthyBlue"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {slots.length === 0 && (
              <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3">{mentorName} isn&apos;t available on this day. Try another date.</p>
            )}
            <p className="text-xs text-slate-500 mt-2">Crossed-out times are taken or less than an hour away. {mentorName} confirms each request.</p>
            {availability && (
              <p className="text-xs text-slate-500 mt-1">{mentorName}&apos;s usual hours: {describeAvailability(availability).join(" · ")}</p>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">What</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Session type"
              name="type"
              value={teamId ? "team" : type}
              disabled={!!teamId}
              onChange={(e) => setType(e.target.value)}
              options={[
                { value: "1-on-1", label: "1-on-1 guidance" },
                { value: "code-review", label: "Code review" },
                { value: "career", label: "Career chat" },
                ...(teamId ? [{ value: "team", label: "Team session" }] : []),
              ]}
            />
            {teams.length > 0 && (
              <Select
                label="For a team? (optional)"
                name="teamId"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                options={[{ value: "", label: "Just me" }, ...teams.map((t) => ({ value: t.id, label: t.name }))]}
              />
            )}
          </div>
          <TextInput label="Topic" name="topic" required minLength={3} maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Review our database schema before launch" />
          <TextArea label="Anything to prepare? (optional)" name="notes" rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Links, questions, context…" />
        </section>

        <SubmitButton loading={loading} loadingText="Requesting…">Request session</SubmitButton>
      </form>
    </Card>
  );
}
