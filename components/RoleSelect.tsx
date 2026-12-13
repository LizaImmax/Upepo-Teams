"use client";

import { useRouter } from "next/navigation";
import { useApi } from "./forms/fields";

export function RoleSelect({ userId, role, disabled }: { userId: string; role: string; disabled?: boolean }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  return (
    <div>
      <select
        aria-label="Role"
        defaultValue={role}
        disabled={disabled || loading}
        onChange={async (e) => {
          if (await call(`/api/admin/users/${userId}`, "PATCH", { role: e.target.value })) router.refresh();
        }}
        className="px-2 py-1 border border-slate-300 rounded-md text-sm bg-white disabled:opacity-60"
      >
        {["MEMBER", "MENTOR", "COMPANY", "ADMIN"].map((r) => (
          <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-700 mt-1">{error}</p>}
    </div>
  );
}
