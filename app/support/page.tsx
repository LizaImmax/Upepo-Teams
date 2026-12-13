import Link from "next/link";
import { Mail, BookOpen, Flag, KeyRound } from "lucide-react";
import { PageShell, Card } from "@/components/PageShell";

export const metadata = { title: "Support · Upepo Teams", description: "Get help with Upepo Teams." };

const EMAIL = "upepoecosystem@gmail.com";

export default function SupportPage() {
  const help = [
    { icon: KeyRound, title: "Can't sign in", body: <>Use <Link href="/auth/forgot-password" className="text-trustworthyBlue hover:underline">Forgot password</Link>. If you signed up with GitHub or Google, use the same button again.</> },
    { icon: BookOpen, title: "How something works", body: <>The <Link href="/docs" className="text-trustworthyBlue hover:underline">help centre</Link> covers teams, check-ins, mentors and your record.</> },
    { icon: Flag, title: "Someone is behaving badly", body: <>Use <strong>Report</strong> on their profile, team or post, or email us. Read the <Link href="/conduct" className="text-trustworthyBlue hover:underline">Code of Conduct</Link>.</> },
  ];
  return (
    <PageShell title="Support" subtitle="We're a small team and reply to every message, usually within two working days." width="medium">
      <div className="space-y-6">
        <Card className="p-6 sm:p-8 flex flex-col sm:flex-row gap-4 sm:items-center">
          <Mail className="w-10 h-10 text-trustworthyBlue shrink-0" aria-hidden />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-slate-900">Email us</h2>
            <p className="text-slate-600">Tell us what you were doing, what you expected and what happened. A screenshot helps.</p>
          </div>
          <a href={`mailto:${EMAIL}?subject=Upepo%20Teams%20support`} className="px-5 py-3 rounded-lg bg-energeticOrange text-white font-semibold hover:bg-orange-600 text-center">{EMAIL}</a>
        </Card>
        <div className="grid sm:grid-cols-3 gap-4">
          {help.map((h) => (
            <Card key={h.title} className="p-5">
              <h.icon className="w-6 h-6 text-trustworthyBlue mb-2" aria-hidden />
              <h3 className="font-semibold text-slate-900 mb-1">{h.title}</h3>
              <p className="text-sm text-slate-600">{h.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
