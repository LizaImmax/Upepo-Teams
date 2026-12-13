import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { PortfolioForm } from "@/components/forms/PortfolioForm";
import { linkableTeams } from "@/lib/portfolio";

export const metadata = { title: "Edit portfolio project · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function EditPortfolioItemPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/portfolio/${params.id}/edit`);
  const item = await prisma.portfolioProject.findUnique({ where: { id: params.id } });
  if (!item || item.userId !== user.id) notFound();

  return (
    <PageShell title="Edit case study" back={{ href: "/portfolio", label: "Back to portfolio" }} width="medium">
      <PortfolioForm itemId={item.id} initial={item} teams={await linkableTeams(user.id)} />
    </PageShell>
  );
}
