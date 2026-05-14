import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// GET /api/mentorship - Get all mentors or mentees
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role'); // 'mentor' or 'mentee'

    // TODO: Once database connected, fetch from Prisma
    // const mentors = await prisma.user.findMany({
    //   where: { isMentor: true },
    //   select: { id: true, name: true, email: true, bio: true, expertise: true },
    // });

    return NextResponse.json(
      {
        mentors: [],
        message: "Mentorship list will be populated once database is connected",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching mentorship data:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentorship data" },
      { status: 500 }
    );
  }
}

// POST /api/mentorship - Create mentorship request or relationship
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
    const { mentorId, message } = body;

    if (!mentorId) {
      return NextResponse.json(
        { error: "Missing mentorId" },
        { status: 400 }
      );
    }

    // TODO: Once database connected, create mentorship in Prisma
    // const mentorship = await prisma.mentorship.create({
    //   data: {
    //     menteeId: user.id,
    //     mentorId,
    //     status: "PENDING",
    //     message,
    //   },
    // });

    return NextResponse.json(
      {
        message: "Mentorship request sent successfully",
        placeholder: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating mentorship:", error);
    return NextResponse.json(
      { error: "Failed to create mentorship request" },
      { status: 500 }
    );
  }
}
