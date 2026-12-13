"use client";

import { useRouter } from "next/navigation";
import { useApi } from "../forms/fields";

export function ReportActions({ id, canHide, hidden, isTeam }: { id: string; canHide: boolean; hidden: boolean; isTeam: boolean }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const act = async (action: string) => {
    if (await call(`/api/admin/reports/${id}`, "PATCH", { action })) router.refresh();
  };
  const btn = "px-3 py-1.5 rounded-lg text-sm font-semibold disabled:opacity-50";
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {canHide && !hidden && <button disabled={loading} onClick={() => act("hide")} className={`${btn} bg-red-600 text-white hover:bg-red-700`}>Hide it</button>}
      {canHide && hidden && <button disabled={loading} onClick={() => act("unhide")} className={`${btn} bg-slate-200 text-slate-800 hover:bg-slate-300`}>Unhide</button>}
      {isTeam && <button disabled={loading} onClick={() => act("archive-team")} className={`${btn} bg-red-600 text-white hover:bg-red-700`}>Archive team</button>}
      <button disabled={loading} onClick={() => act("dismiss")} className={`${btn} bg-white border border-slate-300 text-slate-700 hover:bg-slate-50`}>Dismiss</button>
      {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
    </div>
  );
}
