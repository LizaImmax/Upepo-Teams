import { PageShell } from "@/components/PageShell";
import { PortfolioForm } from "@/components/forms/PortfolioForm";
import { requirePageUser } from "@/lib/session";
import { linkableTeams } from "@/lib/portfolio";

export const metadata = { title: "Add a portfolio project · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function AddPortfolioItemPage({ searchParams }: { searchParams: { teamId?: string } }) {
  const user = await requirePageUser("/portfolio/add");
  const teams = await linkableTeams(user.id);
  const preset = teams.find((t) => t.id === searchParams.teamId);
  return (
    <PageShell title="Add a case study" subtitle="Show employers what you built, why, and what changed because of it." back={{ href: "/portfolio", label: "Back to portfolio" }} width="medium">
      <PortfolioForm teams={teams} initial={preset ? { teamId: preset.id, title: preset.name } : undefined} />
    </PageShell>
  );
}
