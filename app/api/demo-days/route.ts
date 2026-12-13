import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, forbidden } from "@/lib/api";

const schema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).nullish(),
  startsAt: z.coerce.date(),
  streamUrl: z.string().trim().url().max(500).nullish().or(z.literal("").transform(() => null)),
});

// POST /api/demo-days - admins schedule a demo day
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw forbidden("Only admins can schedule demo days");
  const d = await parseBody(req, schema);
  const demoDay = await prisma.demoDay.create({ data: { ...d, description: d.description || null, streamUrl: d.streamUrl || null } });
  return NextResponse.json({ demoDay }, { status: 201 });
});
