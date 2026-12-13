// WhatsApp Cloud API (Meta). Everything here is a no-op until
// WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set.
import crypto from "crypto";

const GRAPH = "https://graph.facebook.com/v21.0";

export const whatsappEnabled = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

/** Normalises Kenyan and international numbers to E.164 (+254712345678). */
export function normalisePhone(input: string): string | null {
  let d = input.replace(/[\s()-]/g, "");
  if (d.startsWith("00")) d = "+" + d.slice(2);
  if (/^0[17]\d{8}$/.test(d)) d = "+254" + d.slice(1); // 07xx / 01xx Kenyan mobile
  if (/^254\d{9}$/.test(d)) d = "+" + d;
  return /^\+[1-9]\d{7,14}$/.test(d) ? d : null;
}

/**
 * Sends a message. Messages that start a conversation must use a template
 * approved in Meta Business Manager, so when WHATSAPP_TEMPLATE is set the
 * text goes into that template's single body variable ({{1}}). Free-form
 * text only arrives if the person messaged us in the last 24 hours.
 */
export async function sendWhatsApp(to: string, text: string, opts: { reply?: boolean } = {}): Promise<boolean> {
  if (!whatsappEnabled()) return false;
  const template = process.env.WHATSAPP_TEMPLATE;
  const body =
    template && !opts.reply
      ? {
          messaging_product: "whatsapp",
          to: to.replace("+", ""),
          type: "template",
          template: {
            name: template,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "en" },
            components: [{ type: "body", parameters: [{ type: "text", text: text.slice(0, 1000) }] }],
          },
        }
      : { messaging_product: "whatsapp", to: to.replace("+", ""), type: "text", text: { body: text.slice(0, 4000) } };
  try {
    const res = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("WhatsApp send failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("WhatsApp send failed", err);
    return false;
  }
}

/** Checks Meta's X-Hub-Signature-256 header against the raw request body. */
export function verifySignature(raw: string, header: string | null): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !header?.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  const given = header.slice(7);
  return given.length === expected.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export type ParsedCheckIn = {
  accomplishments: string;
  nextWeekGoals: string;
  blockers: string | null;
  healthStatus: "green" | "yellow" | "red";
};

/**
 * Parses a check-in sent as a WhatsApp message, for example:
 *   Done: finished the login page
 *   Next: payments screen
 *   Blockers: none
 *   Health: green
 * Labels are case-insensitive; Swahili labels (Nimefanya / Ijayo / Vikwazo /
 * Hali) work too. Health also accepts 1/2/3 or emoji 🟢🟡🔴.
 */
export function parseCheckInMessage(text: string): ParsedCheckIn | null {
  const fields: Record<string, string> = {};
  const alias: Record<string, string> = {
    done: "done", did: "done", accomplished: "done", nimefanya: "done",
    next: "next", goals: "next", ijayo: "next",
    blockers: "blockers", blocker: "blockers", blocked: "blockers", vikwazo: "blockers",
    health: "health", status: "health", hali: "health",
  };
  let current: string | null = null;
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*\*?([A-Za-z]+)\*?\s*[:\-–]\s*(.*)$/);
    const key = m ? alias[m[1]!.toLowerCase()] : undefined;
    if (key) {
      current = key;
      fields[key] = m![2]!.trim();
    } else if (current && line.trim()) {
      fields[current] = `${fields[current]}\n${line.trim()}`.trim();
    }
  }
  if (!fields.done || !fields.next || fields.done.length < 3 || fields.next.length < 3) return null;

  const h = (fields.health ?? "").toLowerCase();
  const healthStatus: ParsedCheckIn["healthStatus"] =
    /red|3|🔴|help|mbaya/.test(h) ? "red" : /yellow|amber|2|🟡|concern|wasiwasi/.test(h) ? "yellow" : "green";
  const blockers = fields.blockers && !/^(none|no|nothing|n\/a|-|hakuna)\.?$/i.test(fields.blockers) ? fields.blockers : null;
  return {
    accomplishments: fields.done.slice(0, 3000),
    nextWeekGoals: fields.next.slice(0, 3000),
    blockers: blockers?.slice(0, 3000) ?? null,
    healthStatus,
  };
}

export const checkInHowTo =
  "Reply in this format:\nDone: what you finished\nNext: your goals for next week\nBlockers: anything in your way (or none)\nHealth: green, yellow or red";
