import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/portfolio - Get user's portfolio
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // TODO: Once database connected, fetch from Prisma
    // const portfolio = await prisma.portfolio.findMany({
    //   where: { userId },
    //   include: { items: true },
    // });

    return NextResponse.json(
      {
        portfolio: [],
        message: "Portfolio will be populated once database is connected",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    return NextResponse.json(
      { error: "Failed to fetch portfolio" },
      { status: 500 }
    );
  }
}

// POST /api/portfolio - Create portfolio item
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized - please sign in" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, type, url, imageUrl, skills } = body;

    // Validation
    if (!title || !description || !type) {
      return NextResponse.json(
        { error: "Missing required fields: title, description, type" },
        { status: 400 }
      );
    }

    // TODO: Once database connected, create portfolio item in Prisma
    // const item = await prisma.portfolioItem.create({
    //   data: {
    //     title,
    //     description,
    //     type,
    //     url: url || null,
    //     imageUrl: imageUrl || null,
    //     skills: skills || [],
    //     portfolioId: portfolio.id,
    //   },
    // });

    return NextResponse.json(
      {
        message: "Portfolio item created successfully",
        placeholder: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to create portfolio item" },
      { status: 500 }
    );
  }
}
