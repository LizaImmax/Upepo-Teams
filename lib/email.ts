/**
 * Transactional email through Resend's HTTP API (task 165).
 * Switched off until RESEND_API_KEY and EMAIL_FROM are set; every call then
 * returns false and the app falls back to in-app notifications.
 */
const API_URL = () => process.env.EMAIL_API_URL || "https://api.resend.com/emails";

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export const appUrl = () => (process.env.NEXTAUTH_URL ?? "").replace(/\/$/, "");

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Simple branded layout. Plain text is always sent alongside. */
export function emailHtml({ heading, body, button }: { heading: string; body: string; button?: { label: string; url: string } }) {
  const paras = body.split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px;line-height:1.5">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
  const btn = button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(button.url)}" style="background:#f97316;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block">${escapeHtml(button.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<p style="font-weight:700;font-size:18px;margin:0 0 24px">Upepo Teams</p>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:28px">
<h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(heading)}</h1>${paras}${btn}
</div>
<p style="font-size:12px;color:#64748b;margin-top:20px">You're getting this because you have an Upepo Teams account. Change which emails you get in <a href="${appUrl()}/settings" style="color:#64748b">Settings</a>.</p>
</div></body></html>`;
}

export type Email = { to: string; subject: string; heading: string; body: string; button?: { label: string; url: string } };

/** Sends one email. Never throws; returns whether the provider accepted it. */
export async function sendEmail(e: Email): Promise<boolean> {
  if (!emailEnabled()) return false;
  const text = `${e.heading}\n\n${e.body}${e.button ? `\n\n${e.button.label}: ${e.button.url}` : ""}\n\n— Upepo Teams`;
  try {
    const res = await fetch(API_URL(), {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [e.to],
        subject: e.subject,
        html: emailHtml(e),
        text,
        ...(process.env.EMAIL_REPLY_TO && { reply_to: process.env.EMAIL_REPLY_TO }),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("email failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("email failed", err);
    return false;
  }
}
