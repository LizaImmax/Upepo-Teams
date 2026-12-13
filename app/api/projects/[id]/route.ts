import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, notFound } from "@/lib/api";
import { projectUpdateSchema } from "@/lib/validation";
import { assertProjectOwner } from "@/lib/permissions";

type Ctx = { params: { id: string } };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true, image: true } },
      teams: { select: { id: true, name: true, status: true, maxMembers: true, _count: { select: { members: true } } } },
    },
  });
  if (!project) throw notFound("Project");
  return NextResponse.json({ project });
});

export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  await assertProjectOwner(params.id, user);
  const data = await parseBody(req, projectUpdateSchema);
  const project = await prisma.project.update({ where: { id: params.id }, data });
  return NextResponse.json({ project });
});

// Soft delete: teams may still reference the project.
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  await assertProjectOwner(params.id, user);
  await prisma.project.update({ where: { id: params.id }, data: { isActive: false } });
  return NextResponse.json({ message: "Project archived" });
});
