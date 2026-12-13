import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { canManageTeam } from "@/lib/teams";
import { PageShell } from "@/components/PageShell";
import { MemberManager } from "@/components/teams/MemberManager";

export const dynamic = "force-dynamic";

export default async function TeamMembersPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/teams/${params.id}/members`);
  const team = await prisma.team.findUnique({ where: { id: params.id } });
  if (!team) notFound();
  if (!(await canManageTeam(team, user))) redirect(`/teams/${team.id}`);

  const userSel = { select: { name: true, email: true, image: true } };
  const [members, applications] = await Promise.all([
    prisma.teamMember.findMany({ where: { teamId: team.id, status: "ACTIVE" }, include: { user: userSel }, orderBy: { joinedAt: "asc" } }),
    prisma.teamApplication.findMany({ where: { teamId: team.id, status: "pending" }, include: { user: userSel }, orderBy: { createdAt: "asc" } }),
  ]);

  return (
    <PageShell title="Manage members" subtitle={team.name} back={{ href: `/teams/${team.id}`, label: "Back to team" }}>
      <MemberManager teamId={team.id} creatorId={team.creatorId} maxMembers={team.maxMembers} members={members} applications={applications} />
    </PageShell>
  );
}
