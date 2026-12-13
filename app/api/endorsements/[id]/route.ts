import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, forbidden, notFound } from "@/lib/api";

// DELETE /api/endorsements/[id] - the author (or an admin) withdraws it
export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const e = await prisma.endorsement.findUnique({ where: { id: params.id }, select: { authorId: true } });
  if (!e) throw notFound("Endorsement");
  if (e.authorId !== user.id && user.role !== "ADMIN") throw forbidden();
  await prisma.endorsement.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
});
