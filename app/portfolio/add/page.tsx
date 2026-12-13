import { PageShell } from "@/components/PageShell";
import { PortfolioForm } from "@/components/forms/PortfolioForm";

export default function AddPortfolioItemPage() {
  return (
    <PageShell title="Add a case study" subtitle="Show employers what you built, why, and what changed because of it." back={{ href: "/portfolio", label: "Back to portfolio" }} width="medium">
      <PortfolioForm />
    </PageShell>
  );
}
