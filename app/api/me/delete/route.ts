import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, badRequest, forbidden } from "@/lib/api";
import { deleteAccount } from "@/lib/account";

export const dynamic = "force-dynamic";

const schema = z.object({
  confirm: z.literal("DELETE", { errorMap: () => ({ message: "type DELETE to confirm" }) }),
  password: z.string().max(200).optional(),
});

// POST /api/me/delete - delete my account (password required for email/password accounts)
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const { password } = await parseBody(req, schema);
  const me = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { password: true, role: true, deletedAt: true } });
  if (me.deletedAt) return NextResponse.json({ ok: true });
  if (me.password) {
    if (!password) throw badRequest("Enter your password to confirm");
    if (!(await bcrypt.compare(password, me.password))) throw forbidden("That password isn't right");
  }
  if (me.role === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN", deletedAt: null } });
    if (admins <= 1) throw badRequest("You're the only admin. Make someone else an admin first.");
  }
  await deleteAccount(user.id);
  return NextResponse.json({ ok: true });
});
