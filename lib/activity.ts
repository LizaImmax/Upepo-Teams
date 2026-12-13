import { prisma } from "./prisma";
import { teamMentorIds } from "./endorsements";

type U = { id: string; role: string } | null;

/** Who may see and post to a team's activity feed: members, the team's mentors, admins. */
export async function teamInsider(teamId: string, user: U): Promise<{ member: boolean; mentor: boolean; allowed: boolean }> {
  if (!user) return { member: false, mentor: false, allowed: false };
  const m = await prisma.teamMember.findUnique({ where: { teamId_userId: { teamId, userId: user.id } }, select: { status: true } });
  const member = m?.status === "ACTIVE" || m?.status === "COMPLETED";
  const mentor = !member && (await teamMentorIds(teamId)).includes(user.id);
  return { member, mentor, allowed: member || mentor || user.role === "ADMIN" };
}

export type ActivityItem = {
  id: string;
  kind: "post" | "joined" | "checkin" | "endorsement" | "session" | "demo";
  at: Date;
  actor: { id: string; name: string | null; image: string | null } | null;
  text: string;
  postId?: string;
};

/**
 * A team's recent activity: posts plus events the app already records
 * (members joining, check-ins, sign-offs, sessions, demo day sign-ups).
 */
export async function teamActivity(teamId: string, limit = 30): Promise<ActivityItem[]> {
  const person = { select: { id: true, name: true, image: true } };
  const [posts, joins, checkIns, endorsements, sessions, demos] = await Promise.all([
    prisma.teamPost.findMany({ where: { teamId, hiddenAt: null }, include: { author: person }, orderBy: { createdAt: "desc" }, take: limit }),
    prisma.teamMember.findMany({ where: { teamId, status: { in: ["ACTIVE", "COMPLETED"] } }, include: { user: person }, orderBy: { joinedAt: "desc" }, take: limit }),
    prisma.teamCheckIn.findMany({ where: { teamId }, include: { author: person }, orderBy: { createdAt: "desc" }, take: limit }),
    prisma.endorsement.findMany({ where: { teamId, hiddenAt: null }, include: { author: person, subject: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: limit }),
    prisma.mentorSession.findMany({ where: { teamId, status: { in: ["scheduled", "completed"] } }, include: { mentor: person }, orderBy: { scheduledAt: "desc" }, take: limit }),
    prisma.demoDayEntry.findMany({ where: { teamId }, include: { demoDay: { select: { title: true } } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const first = (n: string | null) => n?.split(" ")[0] ?? "Someone";

  const items: ActivityItem[] = [
    ...posts.map((p) => ({ id: `post:${p.id}`, postId: p.id, kind: "post" as const, at: p.createdAt, actor: p.author, text: p.body })),
    ...joins.map((j) => ({ id: `join:${j.id}`, kind: "joined" as const, at: j.joinedAt, actor: j.user, text: `${first(j.user.name)} joined as ${j.role}` })),
    ...checkIns.map((c) => ({ id: `ci:${c.id}`, kind: "checkin" as const, at: c.createdAt, actor: c.author, text: `${first(c.author?.name ?? null)} posted their week ${c.week} check-in` })),
    ...endorsements.map((e) => ({
      id: `en:${e.id}`,
      kind: "endorsement" as const,
      at: e.createdAt,
      actor: e.author,
      text: e.kind === "mentor" ? `${first(e.author.name)} verified ${first(e.subject?.name ?? null)}'s work` : `${first(e.author.name)} gave the team feedback`,
    })),
    ...sessions
      .filter((s) => s.scheduledAt <= new Date() || s.status === "scheduled")
      .map((s) => ({
        id: `ss:${s.id}`,
        kind: "session" as const,
        at: s.status === "completed" ? s.scheduledAt : s.createdAt,
        actor: s.mentor,
        text: s.status === "completed" ? `Team session with ${first(s.mentor.name)}: ${s.topic ?? ""}` : `Team session booked with ${first(s.mentor.name)}: ${s.topic ?? ""}`,
      })),
    ...demos.map((d) => ({ id: `dd:${d.id}`, kind: "demo" as const, at: d.createdAt, actor: null, text: `The team signed up for ${d.demoDay.title}` })),
  ];
  return items.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, limit);
}
