import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound } from "@/lib/api";
import { teamCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

// GET /api/teams?q=&status= - List teams
export const GET = handler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.toUpperCase();

  const teams = await prisma.team.findMany({
    where: {
      status: status && ["FORMING", "ACTIVE", "COMPLETED", "ARCHIVED"].includes(status)
        ? (status as "FORMING")
        : { not: "ARCHIVED" },
      ...(q && {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { requiredSkills: { has: q } },
        ],
      }),
    },
    include: {
      creator: { select: { id: true, name: true } },
      project: { select: { id: true, title: true, type: true, difficulty: true } },
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ teams });
});

// POST /api/teams - Create a team; the creator becomes its Team Lead
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const data = await parseBody(req, teamCreateSchema);

  if (data.projectId) {
    const project = await prisma.project.findUnique({ where: { id: data.projectId }, select: { isActive: true } });
    if (!project?.isActive) throw notFound("Project");
  }

  const team = await prisma.team.create({
    data: {
      name: data.name,
      description: data.description,
      charter: data.charter ?? null,
      maxMembers: data.maxMembers,
      requiredSkills: data.requiredSkills ?? [],
      preferredTimezone: data.preferredTimezone ?? null,
      projectId: data.projectId ?? null,
      creatorId: user.id,
      members: { create: { userId: user.id, role: "Team Lead", status: "ACTIVE" } },
    },
  });

  return NextResponse.json({ team }, { status: 201 });
});
