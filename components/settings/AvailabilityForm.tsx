"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "../PageShell";
import { ErrorBox, Select, SubmitButton, TextInput, useApi } from "../forms/fields";
import { type Availability, DAY_NAMES, fmtMinutes, fmtOffset } from "@/lib/availability";

type Row = { day: number; start: string; end: string };
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};
const OFFSETS = Array.from({ length: 27 * 2 - 1 }, (_, i) => -12 + i * 0.5).filter((o) => o <= 14);

export function AvailabilityForm({ initial, maxMentees, matched }: { initial: Availability | null; maxMentees: number | null; matched: number }) {
  const router = useRouter();
  const { call, loading, error, setError } = useApi();
  const guessOffset = () => -new Date().getTimezoneOffset() / 60;
  const [tz, setTz] = useState(String(initial?.tzOffset ?? guessOffset()));
  const [rows, setRows] = useState<Row[]>(
    initial?.windows.map((w) => ({ day: w.day, start: fmtMinutes(w.start), end: fmtMinutes(w.end) })) ?? []
  );
  const [max, setMax] = useState(maxMentees == null ? "" : String(maxMentees));
  const [saved, setSaved] = useState(false);

  const update = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <Card className="p-6 sm:p-8">
      <form
        className="space-y-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setSaved(false);
          const windows = rows.map((r) => ({ day: r.day, start: toMin(r.start), end: r.end === "00:00" ? 1440 : toMin(r.end) }));
          if (windows.some((w) => w.end <= w.start)) {
            setError("Each time range must end after it starts");
            return;
          }
          const res = await call("/api/me/availability", "PUT", {
            availability: windows.length ? { tzOffset: Number(tz), windows } : null,
            maxMentees: max === "" ? null : Number(max),
          });
          if (res) {
            setSaved(true);
            router.refresh();
          }
        }}
      >
        <ErrorBox message={error} />
        {saved && <p role="status" className="p-3 rounded-lg bg-green-50 text-green-800 text-sm font-medium">Saved.</p>}

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Weekly hours</h2>
          <p className="text-sm text-slate-600">Mentees can only book sessions inside these hours. Leave empty to allow any time from 7am to 9pm in the mentee&apos;s time zone.</p>
          <Select
            label="Your time zone"
            name="tzOffset"
            value={tz}
            onChange={(e) => setTz(e.target.value)}
            options={OFFSETS.map((o) => ({ value: String(o), label: fmtOffset(o) + (o === 3 ? " (East Africa)" : o === 2 ? " (Central / South Africa)" : o === 1 ? " (West Africa)" : "") }))}
          />
          <ul className="space-y-3">
            {rows.map((r, i) => (
              <li key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                <Select
                  label="Day"
                  name={`day-${i}`}
                  value={String(r.day)}
                  onChange={(e) => update(i, { day: Number(e.target.value) })}
                  options={DAY_NAMES.map((d, n) => ({ value: String(n), label: d }))}
                />
                <TextInput label="From" name={`start-${i}`} type="time" step={1800} value={r.start} onChange={(e) => update(i, { start: e.target.value })} />
                <TextInput label="To" name={`end-${i}`} type="time" step={1800} value={r.end} onChange={(e) => update(i, { end: e.target.value })} />
                <button
                  type="button"
                  onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
                  className="mb-1 p-2.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                  aria-label={`Remove ${DAY_NAMES[r.day]} ${r.start}–${r.end}`}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setRows((x) => [...x, { day: 1, start: "18:00", end: "20:00" }])}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-trustworthyBlue hover:underline"
          >
            <Plus className="w-4 h-4" /> Add hours
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">How many mentees</h2>
          <TextInput
            label="Maximum mentees at a time"
            name="maxMentees"
            type="number"
            min={0}
            max={100}
            value={max}
            onChange={(e) => setMax(e.target.value)}
            hint={`You mentor ${matched} ${matched === 1 ? "person" : "people"} now. Leave empty for no limit. When you're full, your profile says so and new requests are paused.`}
          />
        </section>

        <SubmitButton loading={loading} loadingText="Saving…">Save availability</SubmitButton>
      </form>
    </Card>
  );
}
