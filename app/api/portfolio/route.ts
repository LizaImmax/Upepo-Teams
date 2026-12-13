import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handler, parseBody, requireUser, getOptionalUser } from "@/lib/api";
import { portfolioCreateSchema } from "@/lib/validation";
import { assertTeamLink } from "@/lib/permissions";

export const dynamic = "force-dynamic";

// GET /api/portfolio?userId= - a user's portfolio projects (own: all; others: public only)
export const GET = handler(async (req: Request) => {
  const viewer = await getOptionalUser();
  const userId = new URL(req.url).searchParams.get("userId") ?? viewer?.id;
  if (!userId) return NextResponse.json({ portfolio: [] });

  const portfolio = await prisma.portfolioProject.findMany({
    where: { userId, ...(viewer?.id !== userId && { isPublic: true }) },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ portfolio });
});

// POST /api/portfolio - add a case study to your portfolio
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  const { imageUrl, ...data } = await parseBody(req, portfolioCreateSchema);
  if (data.teamId) await assertTeamLink(data.teamId, user.id);

  const item = await prisma.portfolioProject.create({
    data: {
      ...data,
      techStack: data.techStack ?? [],
      skills: data.skills ?? [],
      images: imageUrl ? [imageUrl] : [],
      userId: user.id,
    },
  });
  return NextResponse.json({ item }, { status: 201 });
});
