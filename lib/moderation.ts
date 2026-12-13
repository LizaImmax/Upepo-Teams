import { prisma } from "./prisma";

export * from "./moderation-shared";
import type { ReportTarget } from "./moderation-shared";

/** Targets an admin can hide from public view. */
export const HIDEABLE: ReportTarget[] = ["user", "brief", "endorsement", "post"];

/** Short description of the reported thing and a link to it, for the admin queue. */
export async function describeTarget(type: string, id: string): Promise<{ label: string; url: string | null; hidden: boolean } | null> {
  switch (type) {
    case "user": {
      const u = await prisma.user.findUnique({ where: { id }, select: { name: true, handle: true, role: true, hiddenAt: true } });
      if (!u) return null;
      return { label: `${u.name ?? "Unnamed"}${u.handle ? ` (@${u.handle})` : ""}`, url: u.handle ? `/u/${u.handle}` : u.role === "MENTOR" ? `/mentors/${id}` : null, hidden: !!u.hiddenAt };
    }
    case "team": {
      const t = await prisma.team.findUnique({ where: { id }, select: { name: true, status: true } });
      return t ? { label: `Team: ${t.name}`, url: `/teams/${id}`, hidden: t.status === "ARCHIVED" } : null;
    }
    case "brief": {
      const p = await prisma.project.findUnique({ where: { id }, select: { title: true, companyName: true, hiddenAt: true } });
      return p ? { label: `Brief: ${p.title}${p.companyName ? ` (${p.companyName})` : ""}`, url: `/projects/${id}`, hidden: !!p.hiddenAt } : null;
    }
    case "session": {
      const s = await prisma.mentorSession.findUnique({ where: { id }, select: { topic: true, mentor: { select: { name: true } } } });
      return s ? { label: `Session with ${s.mentor.name ?? "mentor"}: ${s.topic ?? ""}`, url: null, hidden: false } : null;
    }
    case "endorsement": {
      const e = await prisma.endorsement.findUnique({ where: { id }, select: { statement: true, teamId: true, hiddenAt: true } });
      return e ? { label: `Endorsement: “${e.statement.slice(0, 80)}”`, url: `/teams/${e.teamId}`, hidden: !!e.hiddenAt } : null;
    }
    case "post": {
      const p = await prisma.teamPost.findUnique({ where: { id }, select: { body: true, teamId: true, hiddenAt: true } });
      return p ? { label: `Team post: “${p.body.slice(0, 80)}”`, url: `/teams/${p.teamId}`, hidden: !!p.hiddenAt } : null;
    }
  }
  return null;
}

/** Hide or unhide reported content. */
export async function setHidden(type: string, id: string, hidden: boolean) {
  const hiddenAt = hidden ? new Date() : null;
  switch (type) {
    case "user":
      await prisma.user.update({ where: { id }, data: { hiddenAt } });
      return true;
    case "brief":
      await prisma.project.update({ where: { id }, data: { hiddenAt } });
      return true;
    case "endorsement":
      await prisma.endorsement.update({ where: { id }, data: { hiddenAt } });
      return true;
    case "post":
      await prisma.teamPost.update({ where: { id }, data: { hiddenAt } });
      return true;
  }
  return false;
}
