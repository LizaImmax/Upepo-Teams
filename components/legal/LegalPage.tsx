import { PageShell, Card } from "@/components/PageShell";

export const LEGAL_UPDATED = "13 December 2026";
export const CONTACT_EMAIL = "upepoecosystem@gmail.com";

/** Shared layout for privacy, terms and code of conduct. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <PageShell title={title} subtitle={`Last updated ${LEGAL_UPDATED}`} width="medium">
      <Card className="p-6 sm:p-10">
        <div className="space-y-8 text-slate-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_p+p]:mt-3 [&_a]:text-upepo-blue [&_a:hover]:underline">
          {children}
        </div>
      </Card>
    </PageShell>
  );
}

export function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
