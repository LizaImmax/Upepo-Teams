import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser } from "@/lib/api";
import { projectCreateSchema, projectTypes, difficulties } from "@/lib/validation";

export const dynamic = "force-dynamic";

// GET /api/projects?type=&difficulty=&q=
export const GET = handler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as (typeof projectTypes)[number] | null;
  const difficulty = searchParams.get("difficulty") as (typeof difficulties)[number] | null;
  const q = searchParams.get("q")?.trim();

  const projects = await prisma.project.findMany({
    where: {
      isActive: true,
      hiddenAt: null,
      ...(type && projectTypes.includes(type) && { type }),
      ...(difficulty && difficulties.includes(difficulty) && { difficulty }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { techStack: { has: q } },
        ],
      }),
    },
    include: {
      creator: { select: { id: true, name: true } },
      _count: { select: { teams: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ projects });
});

// POST /api/projects
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const data = await parseBody(req, projectCreateSchema);

  const project = await prisma.project.create({
    data: {
      ...data,
      techStack: data.techStack ?? [],
      skillsToLearn: data.skillsToLearn ?? [],
      creatorId: user.id,
    },
  });
  return NextResponse.json({ project }, { status: 201 });
});
