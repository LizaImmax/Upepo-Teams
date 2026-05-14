import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// POST /api/teams/[id]/members - Add member to team
export async function POST(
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
    const { userId, role = "MEMBER" } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId" },
        { status: 400 }
      );
    }

    // TODO: Verify user is team leader
    // TODO: Check if user is already a member
    // TODO: Check team is not at maxMembers
    // TODO: Add member to team
    // const member = await prisma.teamMember.create({
    //   data: {
    //     teamId: id,
    //     userId,
    //     role,
    //   },
    // });

    return NextResponse.json(
      { message: "Member added to team" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding member:", error);
    return NextResponse.json(
      { error: "Failed to add member" },
      { status: 500 }
    );
  }
}

// DELETE /api/teams/[id]/members/[userId] - Remove member from team
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, userId } = params;

    // TODO: Verify user is team leader or is the member being removed
    // TODO: Remove member from team
    // await prisma.teamMember.delete({
    //   where: {
    //     teamId_userId: {
    //       teamId: id,
    //       userId,
    //     },
    //   },
    // });

    return NextResponse.json(
      { message: "Member removed from team" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error removing member:", error);
    return NextResponse.json(
      { error: "Failed to remove member" },
      { status: 500 }
    );
  }
}
