"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

const control =
  "w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-trustworthyBlue/40 focus:border-trustworthyBlue transition";

type Base = { label: string; name: string; hint?: string; required?: boolean };

export function Field({ label, name, hint, required, children }: Base & { children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-energeticOrange">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-500 mt-1.5">{hint}</p>}
    </div>
  );
}

export function TextInput({ label, name, hint, required, ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} name={name} hint={hint} required={required}>
      <input id={name} name={name} required={required} className={control} {...rest} />
    </Field>
  );
}

export function TextArea({ label, name, hint, required, ...rest }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} name={name} hint={hint} required={required}>
      <textarea id={name} name={name} required={required} className={`${control} resize-y`} {...rest} />
    </Field>
  );
}

export function Select({
  label,
  name,
  hint,
  required,
  options,
  ...rest
}: Base & React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <Field label={label} name={name} hint={hint} required={required}>
      <select id={name} name={name} required={required} className={control} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm font-medium">
      {message}
    </div>
  );
}

export function SubmitButton({ loading, children, loadingText }: { loading: boolean; children: React.ReactNode; loadingText?: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800 disabled:opacity-60 transition"
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {loading ? loadingText ?? "Saving..." : children}
    </button>
  );
}

/** Small helper for JSON form submissions with { error } responses. */
export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function call<T = unknown>(url: string, method: string, body?: unknown): Promise<T | null> {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        window.location.href = `/auth/signin?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
        return null;
      }
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      return data as T;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { call, loading, error, setError };
}
