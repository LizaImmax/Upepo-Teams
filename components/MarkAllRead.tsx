"use client";

import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { useApi } from "./forms/fields";

export function MarkAllRead() {
  const router = useRouter();
  const { call, loading } = useApi();
  return (
    <button
      disabled={loading}
      onClick={async () => (await call("/api/notifications", "POST", {})) && router.refresh()}
      className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white rounded-lg font-semibold text-slate-700 hover:bg-slate-50"
    >
      <CheckCheck className="w-4 h-4" /> Mark all read
    </button>
  );
}
