import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, getOptionalUser, notFound } from "@/lib/api";
import { portfolioUpdateSchema } from "@/lib/validation";
import { assertTeamLink } from "@/lib/permissions";

type Ctx = { params: { id: string } };

async function ownItem(id: string, userId: string) {
  const item = await prisma.portfolioProject.findUnique({ where: { id } });
  // 404 (not 403) so we don't reveal other people's private items exist.
  if (!item || item.userId !== userId) throw notFound("Portfolio item");
  return item;
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const viewer = await getOptionalUser();
  const item = await prisma.portfolioProject.findUnique({ where: { id: params.id } });
  if (!item || (!item.isPublic && item.userId !== viewer?.id)) throw notFound("Portfolio item");
  return NextResponse.json({ item });
});

export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  await ownItem(params.id, user.id);
  const { imageUrl, ...data } = await parseBody(req, portfolioUpdateSchema);
  if (data.teamId) await assertTeamLink(data.teamId, user.id);
  const item = await prisma.portfolioProject.update({
    where: { id: params.id },
    data: { ...data, ...(imageUrl !== undefined && { images: imageUrl ? [imageUrl] : [] }) },
  });
  return NextResponse.json({ item });
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  await ownItem(params.id, user.id);
  await prisma.portfolioProject.delete({ where: { id: params.id } });
  return NextResponse.json({ message: "Portfolio item deleted" });
});
