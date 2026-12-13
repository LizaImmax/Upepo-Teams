"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Trash2, UserPlus, X } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { ErrorBox, SubmitButton, TextInput, useApi } from "../forms/fields";
import { Card } from "../PageShell";

type Member = { userId: string; role: string; user: { name: string | null; email: string; image: string | null } };
type Application = { id: string; proposedRole: string; message: string; fills?: string[]; user: { name: string | null; email: string; image: string | null } };

export function MemberManager({
  teamId,
  creatorId,
  maxMembers,
  members,
  applications,
}: {
  teamId: string;
  creatorId: string;
  maxMembers: number;
  members: Member[];
  applications: Application[];
}) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [add, setAdd] = useState({ email: "", role: "Member" });
  const full = members.length >= maxMembers;

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <ErrorBox message={error} />

        {applications.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Applications ({applications.length})</h2>
            <ul className="divide-y divide-slate-100">
              {applications.map((a) => (
                <li key={a.id} className="py-4 first:pt-0 flex flex-col sm:flex-row gap-4">
                  <Avatar name={a.user.name ?? a.user.email} image={a.user.image} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900">{a.user.name ?? a.user.email} <span className="font-normal text-slate-500">· wants to be {a.proposedRole}</span></p>
                    {a.fills && a.fills.length > 0 && (
                      <p className="text-sm text-green-800 font-medium mt-0.5">Fills a gap: {a.fills.join(", ")}</p>
                    )}
                    <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{a.message}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      disabled={loading || full}
                      title={full ? "Team is full" : undefined}
                      onClick={async () => (await call(`/api/teams/${teamId}/applications/${a.id}`, "PATCH", { status: "accepted" })) && router.refresh()}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" /> Accept
                    </button>
                    <button
                      disabled={loading}
                      onClick={async () => (await call(`/api/teams/${teamId}/applications/${a.id}`, "PATCH", { status: "rejected" })) && router.refresh()}
                      className="inline-flex items-center gap-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <X className="w-4 h-4" /> Decline
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Members ({members.length}/{maxMembers})</h2>
          <ul className="divide-y divide-slate-100">
            {members.map((m) => (
              <li key={m.userId} className="py-3 first:pt-0 flex items-center gap-3">
                <Avatar name={m.user.name ?? m.user.email} image={m.user.image} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{m.user.name ?? m.user.email}</p>
                  <p className="text-sm text-slate-500 truncate">{m.role} · {m.user.email}</p>
                </div>
                {m.userId !== creatorId && (
                  <button
                    aria-label={`Remove ${m.user.name ?? m.user.email}`}
                    disabled={loading}
                    onClick={async () => {
                      if (!confirm(`Remove ${m.user.name ?? m.user.email} from the team?`)) return;
                      if (await call(`/api/teams/${teamId}/members/${m.userId}`, "DELETE")) router.refresh();
                    }}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <aside>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1 flex items-center gap-2"><UserPlus className="w-5 h-5" /> Add a member</h2>
          <p className="text-sm text-slate-500 mb-4">They need an Upepo Teams account first.</p>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await call(`/api/teams/${teamId}/members`, "POST", add)) {
                setAdd({ email: "", role: "Member" });
                router.refresh();
              }
            }}
          >
            <TextInput label="Email" name="email" type="email" required value={add.email} onChange={(e) => setAdd({ ...add, email: e.target.value })} />
            <TextInput label="Role" name="role" required value={add.role} onChange={(e) => setAdd({ ...add, role: e.target.value })} hint='Include "Lead" (e.g. Tech Lead) to let them manage the team.' />
            <SubmitButton loading={loading}>{full ? "Team is full" : "Add member"}</SubmitButton>
          </form>
        </Card>
      </aside>
    </div>
  );
}
