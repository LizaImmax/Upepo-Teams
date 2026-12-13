"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { ErrorBox, Select, TextArea, useApi } from "../forms/fields";
import { REPORT_REASONS, type ReportTarget } from "@/lib/moderation-shared";

/** A small "Report" link that opens a private report form. */
export function ReportButton({ targetType, targetId, label = "Report", signedIn = true }: { targetType: ReportTarget; targetId: string; label?: string; signedIn?: boolean }) {
  const { call, loading, error } = useApi();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<keyof typeof REPORT_REASONS>("inappropriate");
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);

  if (!signedIn) {
    return (
      <a href={`/auth/signin?callbackUrl=${encodeURIComponent(typeof window === "undefined" ? "/" : window.location.pathname)}`} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600">
        <Flag className="w-3.5 h-3.5" aria-hidden /> {label}
      </a>
    );
  }
  if (done) return <p role="status" className="text-xs text-slate-600">Thanks. An admin will review your report.</p>;

  return (
    <div className="text-left">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600">
        <Flag className="w-3.5 h-3.5" aria-hidden /> {label}
      </button>
      {open && (
        <form
          className="mt-3 space-y-3 p-4 rounded-lg border border-slate-200 bg-slate-50 max-w-md"
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await call("/api/reports", "POST", { targetType, targetId, reason, details: details || null });
            if (res) setDone(true);
          }}
        >
          <ErrorBox message={error} />
          <Select
            label="What's wrong?"
            name={`reason-${targetId}`}
            value={reason}
            onChange={(e) => setReason(e.target.value as keyof typeof REPORT_REASONS)}
            options={Object.entries(REPORT_REASONS).map(([value, label]) => ({ value, label }))}
          />
          <TextArea label="Details (optional)" name={`details-${targetId}`} rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} hint="Only admins see this. The person you report isn't told who reported them." />
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50">
              {loading ? "Sending…" : "Send report"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
