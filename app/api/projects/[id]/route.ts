import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/projects/[id] - Get single project
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // TODO: Once database connected, fetch from Prisma
    // const project = await prisma.project.findUnique({
    //   where: { id },
    //   include: {
    //     creator: { select: { id: true, name: true, email: true } },
    //     projectMembers: { include: { user: true } },
    //   },
    // });

    // if (!project) {
    //   return NextResponse.json(
    //     { error: "Project not found" },
    //     { status: 404 }
    //   );
    // }

    return NextResponse.json(
      { message: "Project details endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// PUT /api/projects/[id] - Update project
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
    const { title, description, type, difficulty, techStack, estimatedWeeks } = body;

    // TODO: Verify user is project creator
    // TODO: Update project in database
    // const project = await prisma.project.update({
    //   where: { id },
    //   data: { title, description, type, difficulty, techStack, estimatedWeeks },
    // });

    return NextResponse.json(
      { message: "Project update endpoint ready for database integration" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[id] - Delete project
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

    // TODO: Verify user is project creator
    // TODO: Delete project from database
    // await prisma.project.delete({
    //   where: { id },
    // });

    return NextResponse.json(
      { message: "Project deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
