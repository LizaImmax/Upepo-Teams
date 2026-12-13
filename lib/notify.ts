import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { sendWhatsApp } from "./whatsapp";
import { emailEnabled, sendEmail } from "./email";

export type NotifyInput = {
  kind: string;
  title: string;
  body?: string;
  url?: string;
  /** Unique per user; a second notification with the same key is skipped. */
  dedupeKey?: string;
  /** Also send to WhatsApp if the person opted in. */
  whatsapp?: boolean;
  /** Also email it (defaults to the same as whatsapp: the notifications worth interrupting for). */
  email?: boolean;
};

const appUrl = () => (process.env.NEXTAUTH_URL ?? "").replace(/\/$/, "");

/** Creates an in-app notification and optionally a WhatsApp message. Never throws. */
export async function notify(userIds: string | string[], n: NotifyInput): Promise<number> {
  const ids = [...new Set(Array.isArray(userIds) ? userIds : [userIds])];
  let sent = 0;
  for (const userId of ids) {
    try {
      await prisma.notification.create({
        data: {
          userId,
          kind: n.kind,
          title: n.title,
          body: n.body ?? null,
          url: n.url ?? null,
          dedupeKey: n.dedupeKey ? `${n.dedupeKey}:${userId}` : null,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") continue; // already sent
      console.error("notify failed", err);
      continue;
    }
    sent++;
    const wantEmail = (n.email ?? n.whatsapp) && emailEnabled();
    if (n.whatsapp || wantEmail) {
      const u = await prisma.user.findUnique({
        where: { id: userId },
        select: { phone: true, whatsappOptIn: true, email: true, emailNotifications: true, deletedAt: true },
      });
      if (!u || u.deletedAt) continue;
      if (n.whatsapp && u.phone && u.whatsappOptIn) {
        const link = n.url ? `\n${appUrl()}${n.url}` : "";
        await sendWhatsApp(u.phone, `${n.title}${n.body ? `\n\n${n.body}` : ""}${link}`);
      }
      if (wantEmail && u.emailNotifications) {
        await sendEmail({
          to: u.email,
          subject: n.title,
          heading: n.title,
          body: n.body ?? "",
          button: n.url ? { label: "Open Upepo Teams", url: `${appUrl()}${n.url}` } : undefined,
        });
      }
    }
  }
  return sent;
}
