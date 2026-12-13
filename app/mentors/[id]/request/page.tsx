import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { MentorshipRequestForm } from "@/components/mentorship/MentorshipRequestForm";

export const metadata = { title: "Request mentorship · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function MentorRequestPage({ params }: { params: { id: string } }) {
  const user = await requirePageUser(`/mentors/${params.id}/request`);
  const mentor = await prisma.user.findFirst({ where: { id: params.id, role: "MENTOR" }, select: { id: true, name: true } });
  if (!mentor) notFound();
  if (mentor.id === user.id) redirect(`/mentors/${mentor.id}`);

  return (
    <PageShell title={`Request mentorship from ${mentor.name ?? "this mentor"}`} back={{ href: `/mentors/${mentor.id}`, label: "Back to profile" }} width="narrow">
      <MentorshipRequestForm mentorId={mentor.id} />
    </PageShell>
  );
}
