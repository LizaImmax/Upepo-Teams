import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { ProfileForm } from "@/components/ProfileForm";
import { suggestHandle } from "@/lib/profile";
import { whatsappEnabled } from "@/lib/whatsapp";

export const metadata = { title: "Your profile · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const user = await requirePageUser("/settings/profile");
  const profile = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { name: true, headline: true, bio: true, location: true, timezone: true, linkedIn: true, github: true, skills: true, interests: true, hoursPerWeek: true, lookingForJob: true, role: true, handle: true, phone: true, whatsappOptIn: true },
  });
  return (
    <PageShell title="Your profile" subtitle="Teams and mentors see this when you apply or request mentorship." width="medium">
      <ProfileForm initial={profile} isMentor={profile.role === "MENTOR"} suggestedHandle={suggestHandle(profile.name)} whatsappLive={whatsappEnabled()} />
    </PageShell>
  );
}
