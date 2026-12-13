"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { ErrorBox, TextInput, useApi } from "../forms/fields";

export function EmailToggle({ initial, live }: { initial: boolean; live: boolean }) {
  const { call, error } = useApi();
  const [on, setOn] = useState(initial);
  return (
    <div>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={on}
          onChange={async (e) => {
            const next = e.target.checked;
            setOn(next);
            if (!(await call("/api/me/preferences", "PUT", { emailNotifications: next }))) setOn(!next);
          }}
          className="mt-1 w-4 h-4 rounded border-slate-300"
        />
        <span>
          <span className="font-medium text-slate-900">Email me about mentorship, sessions and my teams</span>
          <span className="block text-sm text-slate-600">
            Session reminders, mentor replies and team updates. Password and security emails are always sent.
            {!live && " (Email isn't switched on yet, so you'll get these in the app for now.)"}
          </span>
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
    </div>
  );
}

export function DeleteAccount({ needsPassword }: { needsPassword: boolean }) {
  const { call, loading, error } = useApi();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="px-4 py-2.5 rounded-lg border border-red-300 text-red-700 font-semibold hover:bg-red-50">
        Delete my account…
      </button>
    );
  }
  return (
    <form
      className="space-y-4 p-4 rounded-lg border border-red-200 bg-red-50/50"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call("/api/me/delete", "POST", { confirm, password: password || undefined })) {
          await signOut({ callbackUrl: "/?deleted=1" });
        }
      }}
    >
      <p className="text-sm text-slate-800">
        This removes your profile, portfolio, reflections, feedback you received and notifications, and takes you off your teams.
        Your check-ins and sign-offs you gave stay on your teams&apos; pages as &ldquo;Deleted member&rdquo;. This can&apos;t be undone.
      </p>
      <ErrorBox message={error} />
      {needsPassword && <TextInput label="Your password" name="delete-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
      <TextInput label='Type DELETE to confirm' name="delete-confirm" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <div className="flex gap-2">
        <button type="submit" disabled={loading || confirm !== "DELETE"} className="px-4 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50">
          {loading ? "Deleting…" : "Delete my account"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100">Cancel</button>
      </div>
    </form>
  );
}
