"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ClipboardCheck, LogOut, Send } from "lucide-react";
import WeeklyCheckIn from "../WeeklyCheckIn";
import { ErrorBox, SubmitButton, TextArea, TextInput, useApi } from "../forms/fields";

export function JoinTeamForm({ teamId, signedIn, hasPendingApplication }: { teamId: string; signedIn: boolean; hasPendingApplication: boolean }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [done, setDone] = useState(hasPendingApplication);
  const [v, setV] = useState({ proposedRole: "", message: "" });

  if (!signedIn) {
    return (
      <Link href={`/auth/signin?callbackUrl=/teams/${teamId}`} className="block text-center w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
        Sign in to apply
      </Link>
    );
  }
  if (done) {
    return <p className="p-4 rounded-lg bg-blue-50 text-blue-900 text-sm">Your application is in. The team lead will review it soon.</p>;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call(`/api/teams/${teamId}/join`, "POST", v)) {
          setDone(true);
          router.refresh();
        }
      }}
    >
      <ErrorBox message={error} />
      <TextInput label="Role you'd like" name="proposedRole" required minLength={2} value={v.proposedRole} onChange={(e) => setV({ ...v, proposedRole: e.target.value })} placeholder="e.g. Frontend developer" />
      <TextArea label="Why you'd be a good fit" name="message" required minLength={10} rows={4} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} placeholder="Your relevant skills, what you want to learn, and your weekly availability." />
      <SubmitButton loading={loading} loadingText="Sending…">
        <Send className="w-4 h-4" /> Apply to join
      </SubmitButton>
    </form>
  );
}

export function LeaveTeamButton({ teamId, userId }: { teamId: string; userId: string }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  return (
    <div>
      <button
        disabled={loading}
        onClick={async () => {
          if (!confirm("Leave this team?")) return;
          if (await call(`/api/teams/${teamId}/members/${userId}`, "DELETE")) router.refresh();
        }}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-red-700"
      >
        <LogOut className="w-4 h-4" /> Leave team
      </button>
      {error && <p className="text-sm text-red-700 mt-2">{error}</p>}
    </div>
  );
}

export function CheckInButton({ teamId, week }: { teamId: string; week: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-trustworthyBlue text-white rounded-lg font-semibold hover:bg-blue-800">
        <ClipboardCheck className="w-5 h-5" /> Weekly check-in
      </button>
      {open && <WeeklyCheckIn teamId={teamId} weekNumber={week} onClose={() => setOpen(false)} />}
    </>
  );
}
