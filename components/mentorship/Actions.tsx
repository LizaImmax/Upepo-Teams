"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, X, Link2, MessageSquareText } from "lucide-react";
import { useApi } from "../forms/fields";

const btn = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition disabled:opacity-50";

export function MentorshipRequestActions({ id }: { id: string }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const act = async (status: string) => (await call(`/api/mentorship/${id}`, "PUT", { status })) && router.refresh();
  return (
    <div>
      <div className="flex gap-2">
        <button disabled={loading} onClick={() => act("matched")} className={`${btn} bg-green-600 text-white hover:bg-green-700`}><Check className="w-4 h-4" /> Accept</button>
        <button disabled={loading} onClick={() => act("declined")} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}><X className="w-4 h-4" /> Decline</button>
      </div>
      {error && <p className="text-sm text-red-700 mt-2">{error}</p>}
    </div>
  );
}

export function WithdrawRequestButton({ id }: { id: string }) {
  const router = useRouter();
  const { call, loading } = useApi();
  return (
    <button
      disabled={loading}
      onClick={async () => confirm("Withdraw this request?") && (await call(`/api/mentorship/${id}`, "DELETE")) && router.refresh()}
      className="text-sm text-slate-500 hover:text-red-700"
    >
      Withdraw
    </button>
  );
}

export function EndMentorshipButton({ id }: { id: string }) {
  const router = useRouter();
  const { call, loading } = useApi();
  return (
    <button
      disabled={loading}
      onClick={async () => confirm("Mark this mentorship as completed?") && (await call(`/api/mentorship/${id}`, "PUT", { status: "completed" })) && router.refresh()}
      className="text-xs text-slate-500 hover:text-slate-800"
    >
      End mentorship
    </button>
  );
}

export function SessionActions({
  id,
  role,
  status,
  started,
  meetingUrl,
  hasFeedback,
}: {
  id: string;
  role: "mentor" | "mentee";
  status: string;
  started: boolean;
  meetingUrl: string | null;
  hasFeedback: boolean;
}) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState(meetingUrl ?? "");
  const [fbOpen, setFbOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const patch = async (body: object) => {
    if (await call(`/api/sessions/${id}`, "PATCH", body)) {
      setLinkOpen(false);
      setFbOpen(false);
      router.refresh();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {role === "mentor" && status === "requested" && !started && (
          <>
            <button disabled={loading} onClick={() => patch({ status: "scheduled" })} className={`${btn} bg-green-600 text-white hover:bg-green-700`}><Check className="w-4 h-4" /> Confirm</button>
            <button disabled={loading} onClick={() => patch({ status: "declined" })} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}><X className="w-4 h-4" /> Decline</button>
          </>
        )}
        {role === "mentor" && (status === "scheduled" || status === "requested") && !started && (
          <button disabled={loading} onClick={() => setLinkOpen((v) => !v)} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}>
            <Link2 className="w-4 h-4" /> {meetingUrl ? "Change link" : "Add meeting link"}
          </button>
        )}
        {role === "mentor" && status === "scheduled" && started && (
          <button disabled={loading} onClick={() => patch({ status: "completed" })} className={`${btn} bg-accentPurple text-white hover:opacity-90`}><Check className="w-4 h-4" /> Mark completed</button>
        )}
        {(status === "requested" || status === "scheduled") && !started && (
          <button
            disabled={loading}
            onClick={() => confirm("Cancel this session?") && patch({ status: "cancelled" })}
            className={`${btn} text-slate-500 hover:text-red-700`}
          >
            Cancel
          </button>
        )}
        {role === "mentee" && status === "completed" && !hasFeedback && (
          <button disabled={loading} onClick={() => setFbOpen((v) => !v)} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}>
            <MessageSquareText className="w-4 h-4" /> Leave feedback
          </button>
        )}
      </div>
      {linkOpen && (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); patch({ meetingUrl: link }); }}>
          <input type="url" required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://meet.google.com/…" className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm" aria-label="Meeting link" />
          <button disabled={loading} className={`${btn} bg-slate-900 text-white`}>Save</button>
        </form>
      )}
      {fbOpen && (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); patch({ feedback }); }}>
          <textarea required rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What was most helpful? Anything to improve?" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" aria-label="Feedback" />
          <button disabled={loading} className={`${btn} bg-slate-900 text-white`}>Send feedback</button>
        </form>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
