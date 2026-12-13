import Link from "next/link";
import { UserRound, CalendarClock, Download, ChevronRight, MessageSquareHeart, Bell } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { DeleteAccount, EmailToggle } from "@/components/settings/AccountControls";
import { emailEnabled } from "@/lib/email";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings · Upepo Teams" };

export default async function SettingsPage() {
  const user = await requirePageUser("/settings");
  const me = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { role: true, email: true, password: true, emailNotifications: true } });
  const links = [
    { href: "/settings/profile", icon: UserRound, title: "Profile", desc: "Name, skills, public handle, WhatsApp" },
    ...(me.role === "MENTOR" || me.role === "ADMIN" ? [{ href: "/settings/availability", icon: CalendarClock, title: "Availability", desc: "Weekly hours and how many mentees you take" }] : []),
    { href: "/notifications", icon: Bell, title: "Notifications", desc: "Everything we've told you about" },
    { href: "/feedback", icon: MessageSquareHeart, title: "Your feedback", desc: "What mentors and teammates said" },
  ];
  return (
    <PageShell title="Settings" subtitle={`Signed in as ${me.email}`} width="medium">
      <div className="space-y-8">
        <Card className="divide-y divide-slate-100">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center gap-4 p-5 hover:bg-slate-50">
              <l.icon className="w-6 h-6 text-trustworthyBlue" aria-hidden />
              <span className="flex-1">
                <span className="block font-semibold text-slate-900">{l.title}</span>
                <span className="block text-sm text-slate-600">{l.desc}</span>
              </span>
              <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden />
            </Link>
          ))}
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Email</h2>
          <EmailToggle initial={me.emailNotifications} live={emailEnabled()} />
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Your data</h2>
          <p className="text-sm text-slate-600">Download a copy of everything Upepo Teams holds about you, as a JSON file. See our <Link href="/privacy#rights" className="text-trustworthyBlue hover:underline">Privacy Policy</Link> for your rights.</p>
          <a href="/api/me/export" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50">
            <Download className="w-4 h-4" aria-hidden /> Download my data
          </a>
        </Card>

        <Card className="p-6 space-y-4 border-red-200">
          <h2 className="text-lg font-semibold text-red-800">Delete account</h2>
          <DeleteAccount needsPassword={!!me.password} />
        </Card>
      </div>
    </PageShell>
  );
}
