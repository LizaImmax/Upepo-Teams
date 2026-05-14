import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/projects - List all projects
export async function GET(request: NextRequest) {
  try {
    // TODO: Once database connected, fetch from Prisma
    // const projects = await prisma.project.findMany({
    //   include: {
    //     creator: { select: { id: true, name: true } },
    //     projectMembers: { include: { user: true } },
    //   },
    //   orderBy: { createdAt: 'desc' },
    // });

    return NextResponse.json(
      {
        projects: [],
        message: "Projects list will be populated once database is connected",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create new project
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
    const { title, description, type, difficulty, techStack, estimatedWeeks } = body;

    // Validation
    if (!title || !description || !type || !difficulty) {
      return NextResponse.json(
        { error: "Missing required fields: title, description, type, difficulty" },
        { status: 400 }
      );
    }

    if (title.trim().length < 5) {
      return NextResponse.json(
        { error: "Project title must be at least 5 characters" },
        { status: 400 }
      );
    }

    if (description.trim().length < 20) {
      return NextResponse.json(
        { error: "Project description must be at least 20 characters" },
        { status: 400 }
      );
    }

    // TODO: Once database connected, create project in Prisma
    // const project = await prisma.project.create({
    //   data: {
    //     title,
    //     description,
    //     type,
    //     difficulty,
    //     techStack: techStack || [],
    //     estimatedWeeks: estimatedWeeks || 10,
    //     creatorId: user.id,
    //   },
    // });

    return NextResponse.json(
      {
        message: "Project creation endpoint ready for database integration",
        placeholder: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
