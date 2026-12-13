import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { AvailabilityForm } from "@/components/settings/AvailabilityForm";
import { parseAvailability } from "@/lib/availability";

export const dynamic = "force-dynamic";
export const metadata = { title: "Availability · Upepo Teams" };

export default async function AvailabilityPage() {
  const user = await requirePageUser("/settings/availability");
  const me = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { role: true, availability: true, maxMentees: true } });
  if (me.role !== "MENTOR" && me.role !== "ADMIN") redirect("/settings");
  const matched = await prisma.mentorship.count({ where: { mentorId: user.id, status: "matched" } });
  return (
    <PageShell title="Availability" subtitle="When mentees can book you, and how many you take on." back={{ href: "/settings", label: "Settings" }} width="medium">
      <AvailabilityForm initial={parseAvailability(me.availability)} maxMentees={me.maxMentees} matched={matched} />
    </PageShell>
  );
}
