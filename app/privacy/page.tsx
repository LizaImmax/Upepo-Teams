import { PageShell, Card } from "@/components/PageShell";

export const metadata = { title: "Privacy Policy · Upepo Teams" };

export default function Page() {
  return (
    <PageShell title="Privacy Policy" width="narrow">
      <Card className="p-8 space-y-4 text-slate-700">
        <p>Our full Privacy Policy is being finalised.</p>
        <p>
          Questions in the meantime? Email{" "}
          <a href="mailto:upepoecosystem@gmail.com" className="text-trustworthyBlue hover:underline">upepoecosystem@gmail.com</a>.
        </p>
      </Card>
    </PageShell>
  );
}
