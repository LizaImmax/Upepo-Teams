import Link from "next/link";
import { PageShell, Card } from "@/components/PageShell";
import { HELP } from "@/lib/help";

export const metadata = { title: "Guides · Upepo Teams", description: "Step-by-step guides to getting the most from Upepo Teams." };

export default function GuidesPage() {
  const guides = HELP.filter((a) => a.guide);
  return (
    <PageShell title="Guides" subtitle="Step-by-step guides to get the most from your team and mentor." width="medium">
      <ol className="grid sm:grid-cols-2 gap-4">
        {guides.map((g, i) => (
          <li key={g.slug}>
            <Link href={`/docs/${g.slug}`} className="block h-full">
              <Card className="p-6 h-full hover:border-trustworthyBlue transition">
                <p className="text-sm font-semibold text-energeticOrange mb-1">Guide {i + 1}</p>
                <h2 className="text-lg font-bold text-slate-900 mb-1">{g.title}</h2>
                <p className="text-slate-600 text-sm">{g.summary}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
