import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser } from "@/lib/api";

export const dynamic = "force-dynamic";
const schema = z.object({ emailNotifications: z.boolean() });

// PUT /api/me/preferences - notification preferences
export const PUT = handler(async (req: Request) => {
  const user = await requireUser();
  const data = await parseBody(req, schema);
  const saved = await prisma.user.update({ where: { id: user.id }, data, select: { emailNotifications: true } });
  return NextResponse.json(saved);
});
