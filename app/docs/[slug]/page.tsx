import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell, Card } from "@/components/PageShell";
import { HELP, helpBySlug } from "@/lib/help";

export function generateStaticParams() {
  return HELP.map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const a = helpBySlug(params.slug);
  return a ? { title: `${a.title} · Upepo Teams help`, description: a.summary } : { title: "Help · Upepo Teams" };
}

export default function HelpArticlePage({ params }: { params: { slug: string } }) {
  const a = helpBySlug(params.slug);
  if (!a) notFound();
  const i = HELP.indexOf(a);
  const next = HELP[i + 1];
  return (
    <PageShell title={a.title} subtitle={a.summary} back={{ href: "/docs", label: "Help centre" }} width="medium">
      <Card className="p-6 sm:p-10 space-y-8">
        {a.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl font-bold text-slate-900 mb-2">{s.heading}</h2>
            {s.body.map((p, j) => <p key={j} className="text-slate-700 leading-relaxed mt-2">{p}</p>)}
          </section>
        ))}
      </Card>
      <div className="flex justify-between mt-6 text-sm">
        <Link href="/support" className="text-trustworthyBlue hover:underline">Still stuck? Contact support</Link>
        {next && <Link href={`/docs/${next.slug}`} className="text-trustworthyBlue font-semibold hover:underline">Next: {next.title} →</Link>}
      </div>
    </PageShell>
  );
}
