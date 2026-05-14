import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/portfolio/[id] - Get portfolio item details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // TODO: Once database connected, fetch from Prisma
    // const item = await prisma.portfolioItem.findUnique({
    //   where: { id },
    // });

    return NextResponse.json(
      { message: "Portfolio item details endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to fetch portfolio item" },
      { status: 500 }
    );
  }
}

// PUT /api/portfolio/[id] - Update portfolio item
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
    const { title, description, type, url, imageUrl, skills } = body;

    // TODO: Update portfolio item in database
    // const item = await prisma.portfolioItem.update({
    //   where: { id },
    //   data: { title, description, type, url, imageUrl, skills },
    // });

    return NextResponse.json(
      { message: "Portfolio item updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to update portfolio item" },
      { status: 500 }
    );
  }
}

// DELETE /api/portfolio/[id] - Delete portfolio item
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

    // TODO: Delete portfolio item from database
    // await prisma.portfolioItem.delete({
    //   where: { id },
    // });

    return NextResponse.json(
      { message: "Portfolio item deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to delete portfolio item" },
      { status: 500 }
    );
  }
}
