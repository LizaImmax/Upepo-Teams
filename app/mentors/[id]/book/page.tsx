import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { BookingForm } from "@/components/mentorship/BookingForm";

export const metadata = { title: "Book a session · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function BookSessionPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/mentors/${params.id}/book`);
  const mentor = await prisma.user.findFirst({ where: { id: params.id, role: "MENTOR" }, select: { id: true, name: true } });
  if (!mentor) notFound();

  const matched = await prisma.mentorship.findFirst({ where: { mentorId: mentor.id, menteeId: user.id, status: "matched" }, select: { id: true } });
  const teams = await prisma.team.findMany({
    where: { members: { some: { userId: user.id, status: "ACTIVE" } }, status: { in: ["FORMING", "ACTIVE"] } },
    select: { id: true, name: true },
  });

  return (
    <PageShell title={`Book a session with ${mentor.name ?? "your mentor"}`} back={{ href: `/mentors/${mentor.id}`, label: "Back to profile" }} width="medium">
      {matched ? (
        <BookingForm mentorId={mentor.id} mentorName={mentor.name?.split(" ")[0] ?? "Your mentor"} teams={teams} />
      ) : (
        <Card className="p-8 text-center">
          <p className="text-slate-700 mb-4">You can book sessions once {mentor.name ?? "this mentor"} has accepted your mentorship request.</p>
          <Link href={`/mentors/${mentor.id}`} className="inline-block px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold">Go to profile</Link>
        </Card>
      )}
    </PageShell>
  );
}
