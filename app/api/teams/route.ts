import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/teams - List all teams
export async function GET(request: NextRequest) {
  try {
    // TODO: Once database connected, fetch from Prisma
    // const teams = await prisma.team.findMany({
    //   include: {
    //     creator: { select: { id: true, name: true, email: true } },
    //     members: { include: { user: true } },
    //   },
    // });

    // Placeholder response
    return NextResponse.json(
      {
        teams: [],
        message: "Teams list will be populated once database is connected",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}

// POST /api/teams - Create new team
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
    const { name, description, maxMembers } = body;

    // Validation
    if (!name || !description) {
      return NextResponse.json(
        { error: "Missing required fields: name, description" },
        { status: 400 }
      );
    }

    if (name.trim().length < 3) {
      return NextResponse.json(
        { error: "Team name must be at least 3 characters" },
        { status: 400 }
      );
    }

    if (description.trim().length < 10) {
      return NextResponse.json(
        { error: "Team description must be at least 10 characters" },
        { status: 400 }
      );
    }

    // TODO: Once database connected, create team in Prisma
    // const team = await prisma.team.create({
    //   data: {
    //     name,
    //     description,
    //     maxMembers: maxMembers || 6,
    //     creatorId: user.id,
    //     members: {
    //       create: {
    //         userId: user.id,
    //         role: "LEADER",
    //       },
    //     },
    //   },
    //   include: { members: true },
    // });

    return NextResponse.json(
      {
        message: "Team creation endpoint ready for database integration",
        placeholder: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating team:", error);
    return NextResponse.json(
      { error: "Failed to create team" },
      { status: 500 }
    );
  }
}
