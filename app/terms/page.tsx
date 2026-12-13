import { PageShell, Card } from "@/components/PageShell";

export const metadata = { title: "Terms of Service · Upepo Teams" };

export default function Page() {
  return (
    <PageShell title="Terms of Service" width="narrow">
      <Card className="p-8 space-y-4 text-slate-700">
        <p>Our full Terms of Service is being finalised.</p>
        <p>
          Questions in the meantime? Email{" "}
          <a href="mailto:upepoecosystem@gmail.com" className="text-trustworthyBlue hover:underline">upepoecosystem@gmail.com</a>.
        </p>
      </Card>
    </PageShell>
  );
}
