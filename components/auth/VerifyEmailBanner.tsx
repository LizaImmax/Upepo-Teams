"use client";

import { useState } from "react";
import { MailWarning } from "lucide-react";
import { useApi } from "../forms/fields";

export function VerifyEmailBanner({ email }: { email: string }) {
  const { call, loading, error } = useApi();
  const [sent, setSent] = useState(false);
  return (
    <div role="status" className="mb-6 p-4 rounded-xl border border-amber-200 bg-amber-50 flex flex-col sm:flex-row sm:items-center gap-3 text-sm text-amber-900">
      <MailWarning className="w-5 h-5 shrink-0" aria-hidden />
      <p className="flex-1">Please confirm your email address (<strong>{email}</strong>) so we can send reminders and password resets.</p>
      {sent ? (
        <span className="font-semibold">Sent. Check your inbox.</span>
      ) : (
        <button type="button" disabled={loading} onClick={async () => { if (await call("/api/me/verify-email", "POST")) setSent(true); }} className="font-semibold underline disabled:opacity-50">
          {loading ? "Sending…" : "Resend the link"}
        </button>
      )}
      {error && <span className="text-red-700">{error}</span>}
    </div>
  );
}
