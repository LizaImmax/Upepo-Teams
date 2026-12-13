import Link from "next/link";
import { Bell } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { LocalTime } from "@/components/ui/LocalTime";
import { MarkAllRead } from "@/components/MarkAllRead";

export const metadata = { title: "Notifications · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await requirePageUser("/notifications");
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <PageShell title="Notifications" width="medium" actions={unread > 0 ? <MarkAllRead /> : undefined}>
      {items.length === 0 ? (
        <EmptyState icon={Bell} title="Nothing yet" body="Session reminders, team updates and mentor sign-offs will show up here." />
      ) : (
        <Card>
          <ul className="divide-y divide-slate-100">
            {items.map((n) => {
              const inner = (
                <div className="flex gap-3 p-4">
                  <span className={`mt-2 w-2 h-2 rounded-full shrink-0 ${n.readAt ? "bg-transparent" : "bg-energeticOrange"}`} aria-label={n.readAt ? undefined : "Unread"} />
                  <div className="min-w-0">
                    <p className={`text-slate-900 ${n.readAt ? "" : "font-semibold"}`}>{n.title}</p>
                    {n.body && <p className="text-sm text-slate-600 whitespace-pre-line">{n.body}</p>}
                    <p className="text-xs text-slate-400 mt-1"><LocalTime date={n.createdAt} /></p>
                  </div>
                </div>
              );
              return <li key={n.id}>{n.url ? <Link href={n.url} className="block hover:bg-slate-50">{inner}</Link> : inner}</li>;
            })}
          </ul>
        </Card>
      )}
    </PageShell>
  );
}
