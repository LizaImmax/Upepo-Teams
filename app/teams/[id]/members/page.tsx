import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { canManageTeam } from "@/lib/teams";
import { PageShell } from "@/components/PageShell";
import { MemberManager } from "@/components/teams/MemberManager";
import { matchTeam } from "@/lib/matching";

export const metadata = { title: "Team members · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function TeamMembersPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/teams/${params.id}/members`);
  const team = await prisma.team.findUnique({ where: { id: params.id } });
  if (!team) notFound();
  if (!(await canManageTeam(team, user))) redirect(`/teams/${team.id}`);

  const userSel = { select: { name: true, email: true, image: true, skills: true, interests: true, timezone: true, hoursPerWeek: true } };
  const [members, applications] = await Promise.all([
    prisma.teamMember.findMany({ where: { teamId: team.id, status: "ACTIVE" }, include: { user: userSel }, orderBy: { joinedAt: "asc" } }),
    prisma.teamApplication.findMany({ where: { teamId: team.id, status: "pending" }, include: { user: userSel }, orderBy: { createdAt: "asc" } }),
  ]);

  // Which of the team's missing skills each applicant brings.
  const teamShape = { ...team, members: members.map((m) => ({ user: { skills: m.user.skills } })) };
  const withFit = applications
    .map((a) => ({ ...a, fills: matchTeam(a.user, teamShape).fills }))
    .sort((a, b) => b.fills.length - a.fills.length);

  return (
    <PageShell title="Manage members" subtitle={team.name} back={{ href: `/teams/${team.id}`, label: "Back to team" }}>
      <MemberManager teamId={team.id} creatorId={team.creatorId} maxMembers={team.maxMembers} members={members} applications={withFit} />
    </PageShell>
  );
}
