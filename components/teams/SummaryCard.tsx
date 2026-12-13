"use client";

import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { useApi } from "../forms/fields";

type Props = {
  teamId: string;
  latest?: { text: string; createdAt: string; checkIns: number };
  canGenerate: boolean;
  /** Why the button isn't offered, shown to the people who can fix it. */
  note?: string;
};

export function SummaryCard({ teamId, latest, canGenerate, note }: Props) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Sparkles className="w-5 h-5 text-accentPurple" /> Check-in summary
        </h2>
        {canGenerate && (
          <button
            disabled={loading}
            onClick={async () => (await call(`/api/teams/${teamId}/summary`, "POST")) && router.refresh()}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Summarising…" : latest ? "New summary" : "Summarise last 2 weeks"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-700 mb-3">{error}</p>}
      {latest ? (
        <>
          <div className="text-slate-700 whitespace-pre-line text-sm leading-relaxed">{latest.text}</div>
          <p className="text-xs text-slate-400 mt-3">
            Written by AI from {latest.checkIns} check-in{latest.checkIns === 1 ? "" : "s"} on {new Date(latest.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}. It can get things wrong; the check-ins are the source.
          </p>
        </>
      ) : (
        <p className="text-sm text-slate-500">{note ?? "No summary yet."}</p>
      )}
    </div>
  );
}
