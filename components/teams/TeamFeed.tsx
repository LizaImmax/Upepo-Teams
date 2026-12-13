"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Trash2 } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { LocalTime } from "../ui/LocalTime";
import { ErrorBox, useApi } from "../forms/fields";
import { ReportButton } from "../moderation/ReportButton";

export type FeedItem = {
  id: string;
  kind: string;
  at: string;
  text: string;
  postId?: string;
  actor: { id: string; name: string | null; image: string | null } | null;
};

export function TeamFeed({ teamId, items, userId, canModerate }: { teamId: string; items: FeedItem[]; userId: string; canModerate: boolean }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [body, setBody] = useState("");

  return (
    <div id="activity" className="scroll-mt-24">
      <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><MessageSquare className="w-5 h-5" aria-hidden /> Team activity</h2>
      <form
        className="mb-6 space-y-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await call(`/api/teams/${teamId}/posts`, "POST", { body })) {
            setBody("");
            router.refresh();
          }
        }}
      >
        <ErrorBox message={error} />
        <label htmlFor="team-post" className="sr-only">Post an update to your team</label>
        <textarea
          id="team-post"
          rows={2}
          maxLength={1000}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share an update, a question or a win with your team…"
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-trustworthyBlue focus:border-transparent"
        />
        <div className="flex justify-between items-center">
          <p className="text-xs text-slate-500">Only your team and its mentors see this.</p>
          <button type="submit" disabled={loading || !body.trim()} className="px-4 py-2 rounded-lg bg-trustworthyBlue text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50">
            {loading ? "Posting…" : "Post"}
          </button>
        </div>
      </form>
      {items.length === 0 ? (
        <p className="text-slate-600 text-sm">Nothing yet. Say hello to your team.</p>
      ) : (
        <ol className="space-y-4">
          {items.map((it) => (
            <li key={it.id} className="flex gap-3">
              {it.actor ? <Avatar name={it.actor.name ?? "?"} image={it.actor.image} size="sm" /> : <span className="w-8 h-8 rounded-full bg-slate-100 shrink-0" aria-hidden />}
              <div className="min-w-0 flex-1">
                {it.kind === "post" ? (
                  <>
                    <p className="text-sm"><span className="font-semibold text-slate-900">{it.actor?.name ?? "Member"}</span></p>
                    <p className="text-slate-700 whitespace-pre-wrap break-words">{it.text}</p>
                  </>
                ) : (
                  <p className="text-sm text-slate-600">{it.text}</p>
                )}
                <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                  <LocalTime date={it.at} />
                  {it.postId && (it.actor?.id === userId || canModerate) && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-red-600"
                      onClick={async () => {
                        if (confirm("Delete this post?") && (await call(`/api/teams/${teamId}/posts/${it.postId}`, "DELETE"))) router.refresh();
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden /> Delete
                    </button>
                  )}
                  {it.postId && it.actor?.id !== userId && <ReportButton targetType="post" targetId={it.postId} />}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
