"use client";

import { useState } from "react";
import { ErrorBox, TextInput, useApi } from "../forms/fields";

export function ForgotPasswordForm() {
  const { call, loading, error } = useApi();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) {
    return <p role="status" className="p-4 rounded-lg bg-green-50 text-green-800 text-sm">If <strong>{email}</strong> has an account, we&apos;ve sent a link to reset your password. Check your inbox and spam folder. The link expires in 1 hour.</p>;
  }
  return (
    <form
      className="space-y-4 text-left"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await call("/api/auth/forgot-password", "POST", { email })) setSent(true);
      }}
    >
      <ErrorBox message={error} />
      <TextInput label="Email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" disabled={loading} className="w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50">
        {loading ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { call, loading, error, setError } = useApi();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div role="status" className="space-y-4">
        <p className="p-4 rounded-lg bg-green-50 text-green-800 text-sm">Your password has been changed.</p>
        <a href="/auth/signin" className="inline-block w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600">Sign in</a>
      </div>
    );
  }
  return (
    <form
      className="space-y-4 text-left"
      onSubmit={async (e) => {
        e.preventDefault();
        if (pw !== pw2) return setError("The passwords don't match");
        if (await call("/api/auth/reset-password", "POST", { token, password: pw })) setDone(true);
      }}
    >
      <ErrorBox message={error} />
      <TextInput label="New password" name="password" type="password" required minLength={8} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} hint="At least 8 characters" />
      <TextInput label="Confirm new password" name="password2" type="password" required minLength={8} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
      <button type="submit" disabled={loading} className="w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50">
        {loading ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}
