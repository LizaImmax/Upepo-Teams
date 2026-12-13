import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, forbidden, notFound } from "@/lib/api";
import { canManageTeam } from "@/lib/teams";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string; postId: string } };

// DELETE /api/teams/[id]/posts/[postId] - the author, team managers or admins
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const post = await prisma.teamPost.findFirst({ where: { id: params.postId, teamId: params.id }, include: { team: { select: { id: true, creatorId: true } } } });
  if (!post) throw notFound("Post");
  if (post.authorId !== user.id && !(await canManageTeam(post.team, user))) throw forbidden();
  await prisma.teamPost.delete({ where: { id: post.id } });
  return NextResponse.json({ ok: true });
});
