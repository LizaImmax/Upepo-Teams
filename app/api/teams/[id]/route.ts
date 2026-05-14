import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/teams/[id] - Get single team
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // TODO: Once database connected, fetch from Prisma
    // const team = await prisma.team.findUnique({
    //   where: { id },
    //   include: {
    //     creator: { select: { id: true, name: true, email: true } },
    //     members: { include: { user: true } },
    //   },
    // });

    // if (!team) {
    //   return NextResponse.json(
    //     { error: "Team not found" },
    //     { status: 404 }
    //   );
    // }

    return NextResponse.json(
      { message: "Team details endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching team:", error);
    return NextResponse.json(
      { error: "Failed to fetch team" },
      { status: 500 }
    );
  }
}

// PUT /api/teams/[id] - Update team
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { name, description, maxMembers } = body;

    // TODO: Verify user is team leader
    // TODO: Update team in database
    // const team = await prisma.team.update({
    //   where: { id },
    //   data: { name, description, maxMembers },
    // });

    return NextResponse.json(
      { message: "Team update endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating team:", error);
    return NextResponse.json(
      { error: "Failed to update team" },
      { status: 500 }
    );
  }
}

// DELETE /api/teams/[id] - Delete team
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = params;

    // TODO: Verify user is team leader
    // TODO: Delete team from database (cascade will handle members and projects)
    // await prisma.team.delete({
    //   where: { id },
    // });

    return NextResponse.json(
      { message: "Team deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting team:", error);
    return NextResponse.json(
      { error: "Failed to delete team" },
      { status: 500 }
    );
  }
}
