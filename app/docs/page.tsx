import Link from "next/link";
import { ChevronRight, LifeBuoy } from "lucide-react";
import { PageShell, Card } from "@/components/PageShell";
import { HELP } from "@/lib/help";

export const metadata = { title: "Help centre · Upepo Teams", description: "How Upepo Teams works: teams, check-ins, mentors, verified records and your account." };

export default function DocsPage() {
  const groups = [...new Set(HELP.map((a) => a.group))];
  return (
    <PageShell title="Help centre" subtitle="How Upepo Teams works, step by step." width="medium">
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="text-lg font-semibold text-slate-900 mb-3">{g}</h2>
            <Card className="divide-y divide-slate-100">
              {HELP.filter((a) => a.group === g).map((a) => (
                <Link key={a.slug} href={`/docs/${a.slug}`} className="flex items-center gap-4 p-5 hover:bg-slate-50">
                  <span className="flex-1">
                    <span className="block font-semibold text-slate-900">{a.title}</span>
                    <span className="block text-sm text-slate-600">{a.summary}</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden />
                </Link>
              ))}
            </Card>
          </section>
        ))}
        <Card className="p-6 flex items-center gap-4">
          <LifeBuoy className="w-8 h-8 text-trustworthyBlue shrink-0" aria-hidden />
          <p className="text-slate-700">Can&apos;t find what you need? <Link href="/support" className="text-trustworthyBlue font-semibold hover:underline">Contact support</Link>.</p>
        </Card>
      </div>
    </PageShell>
  );
}
