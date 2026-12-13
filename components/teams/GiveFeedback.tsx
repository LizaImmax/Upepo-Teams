"use client";

import { useState } from "react";
import { MessageSquareHeart } from "lucide-react";
import { ErrorBox, TextArea, useApi } from "../forms/fields";

type Mate = { id: string; name: string | null; given?: { strengths: string; growthAreas: string | null; examples: string | null; isAnonymous: boolean } };

/** Teammates (and the team's mentor) give each member structured feedback. */
export function GiveFeedback({ teamId, mates, asMentor }: { teamId: string; mates: Mate[]; asMentor: boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, boolean>>(Object.fromEntries(mates.filter((m) => m.given).map((m) => [m.id, true])));
  if (mates.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-900 mb-1 flex items-center gap-2"><MessageSquareHeart className="w-5 h-5" aria-hidden /> Give feedback</h2>
      <p className="text-sm text-slate-600 mb-4">
        {asMentor ? "Your feedback is signed and goes to the member's private feedback page." : "Say what each teammate does well and one thing to work on. You can stay anonymous."}
      </p>
      <ul className="divide-y divide-slate-100">
        {mates.map((m) => (
          <li key={m.id} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-slate-900">{m.name ?? "Member"}</span>
              <button type="button" onClick={() => setOpenId(openId === m.id ? null : m.id)} aria-expanded={openId === m.id} className="text-sm font-semibold text-trustworthyBlue hover:underline">
                {sent[m.id] ? "Edit feedback" : "Give feedback"}
              </button>
            </div>
            {openId === m.id && (
              <FeedbackForm
                teamId={teamId}
                mate={m}
                asMentor={asMentor}
                onSent={() => {
                  setSent((s) => ({ ...s, [m.id]: true }));
                  setOpenId(null);
                }}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeedbackForm({ teamId, mate, asMentor, onSent }: { teamId: string; mate: Mate; asMentor: boolean; onSent: () => void }) {
  const { call, loading, error } = useApi();
  const [v, setV] = useState({
    strengths: mate.given?.strengths ?? "",
    growthAreas: mate.given?.growthAreas ?? "",
    examples: mate.given?.examples ?? "",
    isAnonymous: mate.given?.isAnonymous ?? false,
  });
  const first = mate.name?.split(" ")[0] ?? "them";
  return (
    <form
      className="mt-3 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call(`/api/teams/${teamId}/feedback`, "POST", { toUserId: mate.id, ...v })) onSent();
      }}
    >
      <ErrorBox message={error} />
      <TextArea label={`What does ${first} do well?`} name={`strengths-${mate.id}`} required rows={3} maxLength={2000} value={v.strengths} onChange={(e) => setV({ ...v, strengths: e.target.value })} />
      <TextArea label="One thing to work on (optional)" name={`growth-${mate.id}`} rows={2} maxLength={2000} value={v.growthAreas} onChange={(e) => setV({ ...v, growthAreas: e.target.value })} />
      <TextArea label="An example (optional)" name={`examples-${mate.id}`} rows={2} maxLength={2000} value={v.examples} onChange={(e) => setV({ ...v, examples: e.target.value })} />
      {!asMentor && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={v.isAnonymous} onChange={(e) => setV({ ...v, isAnonymous: e.target.checked })} className="w-4 h-4 rounded border-slate-300" />
          Don&apos;t show {first} my name
        </label>
      )}
      <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-trustworthyBlue text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
        {loading ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}
