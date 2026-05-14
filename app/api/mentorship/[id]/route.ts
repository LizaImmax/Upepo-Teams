import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/mentorship/[id] - Get mentorship details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // TODO: Once database connected, fetch from Prisma
    // const mentorship = await prisma.mentorship.findUnique({
    //   where: { id },
    //   include: { mentor: true, mentee: true },
    // });

    return NextResponse.json(
      { message: "Mentorship details endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching mentorship:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentorship" },
      { status: 500 }
    );
  }
}

// PUT /api/mentorship/[id] - Update mentorship status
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
    const { status } = body;

    if (!status || !['PENDING', 'ACTIVE', 'COMPLETED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    // TODO: Update mentorship in database
    // const mentorship = await prisma.mentorship.update({
    //   where: { id },
    //   data: { status },
    // });

    return NextResponse.json(
      { message: "Mentorship updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating mentorship:", error);
    return NextResponse.json(
      { error: "Failed to update mentorship" },
      { status: 500 }
    );
  }
}

// DELETE /api/mentorship/[id] - End mentorship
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

    // TODO: Delete mentorship from database
    // await prisma.mentorship.delete({
    //   where: { id },
    // });

    return NextResponse.json(
      { message: "Mentorship ended successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting mentorship:", error);
    return NextResponse.json(
      { error: "Failed to end mentorship" },
      { status: 500 }
    );
  }
}
