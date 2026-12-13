import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

const base = () => (process.env.NEXTAUTH_URL || "https://upepo-teams.vercel.app").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = base();
  const fixed = ["", "/teams", "/projects", "/briefs", "/demo-day", "/mentors", "/about", "/faq", "/docs", "/guides", "/support", "/privacy", "/terms", "/conduct"].map((p) => ({
    url: `${url}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  try {
    const [teams, projects, mentors, profiles] = await Promise.all([
      prisma.team.findMany({ where: { status: { not: "ARCHIVED" } }, select: { id: true, updatedAt: true }, take: 5000 }),
      prisma.project.findMany({ where: { isActive: true, hiddenAt: null }, select: { id: true, updatedAt: true }, take: 5000 }),
      prisma.user.findMany({ where: { role: "MENTOR", deletedAt: null, hiddenAt: null }, select: { id: true, updatedAt: true }, take: 5000 }),
      prisma.user.findMany({ where: { handle: { not: null }, deletedAt: null, hiddenAt: null }, select: { handle: true, updatedAt: true }, take: 5000 }),
    ]);
    return [
      ...fixed,
      ...teams.map((t) => ({ url: `${url}/teams/${t.id}`, lastModified: t.updatedAt })),
      ...projects.map((p) => ({ url: `${url}/projects/${p.id}`, lastModified: p.updatedAt })),
      ...mentors.map((m) => ({ url: `${url}/mentors/${m.id}`, lastModified: m.updatedAt })),
      ...profiles.map((u) => ({ url: `${url}/u/${u.handle}`, lastModified: u.updatedAt })),
    ];
  } catch {
    return fixed;
  }
}
