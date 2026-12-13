import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden, badRequest } from "@/lib/api";

const schema = z.object({ role: z.enum(["MEMBER", "MENTOR", "ADMIN", "COMPANY"]) });

// PATCH /api/admin/users/[id] - admins change a user's role (e.g. approve a mentor)
export const PATCH = handler(async (req: Request, { params }: { params: { id: string } }) => {
  const admin = await requireUser();
  if (admin.role !== "ADMIN") throw forbidden();
  const { role } = await parseBody(req, schema);
  if (params.id === admin.id && role !== "ADMIN") throw badRequest("You can't remove your own admin role");

  const user = await prisma.user.update({ where: { id: params.id }, data: { role }, select: { id: true, role: true } });
  return NextResponse.json({ user });
});
