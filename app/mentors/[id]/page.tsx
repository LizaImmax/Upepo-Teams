import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, MapPin, Linkedin, Github, Send, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { mentorshipStatusLabel } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ReportButton } from "@/components/moderation/ReportButton";
import { describeAvailability, parseAvailability, spacesLeft } from "@/lib/availability";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const m = await prisma.user.findFirst({ where: { id: params.id, role: "MENTOR", deletedAt: null, hiddenAt: null }, select: { name: true, headline: true } });
  if (!m) return { title: "Mentor not found · Upepo Teams" };
  const description = m.headline ? `${m.headline}. Mentor on Upepo Teams.` : "Mentor on Upepo Teams.";
  return { title: `${m.name ?? "Mentor"} · Upepo Teams`, description, openGraph: { title: m.name ?? "Mentor", description, type: "profile" } };
}

export default async function MentorProfilePage({ params }: { params: { id: string } }) {
  const mentor = await prisma.user.findFirst({
    where: { id: params.id, role: "MENTOR", deletedAt: null, hiddenAt: null },
    select: {
      id: true, name: true, image: true, headline: true, bio: true, skills: true, location: true, linkedIn: true, github: true, timezone: true, availability: true, maxMentees: true,
      _count: { select: { mentorships: { where: { status: "matched" } }, mentoringSessions: { where: { status: "completed" } } } },
    },
  });
  if (!mentor) notFound();

  const [teamsSupported, signOffs, menteesAllTime, teamsFinished] = await Promise.all([
    prisma.mentorSession.findMany({ where: { mentorId: mentor.id, teamId: { not: null }, status: { in: ["scheduled", "completed"] } }, select: { teamId: true }, distinct: ["teamId"] }),
    prisma.endorsement.count({ where: { authorId: mentor.id, kind: "mentor" } }),
    prisma.mentorship.count({ where: { mentorId: mentor.id, status: { in: ["matched", "completed"] } } }),
    prisma.team.count({
      where: {
        status: "COMPLETED",
        OR: [
          { mentorSessions: { some: { mentorId: mentor.id, status: "completed" } } },
          { members: { some: { user: { mentees: { some: { mentorId: mentor.id, status: { in: ["matched", "completed"] } } } } } } },
        ],
      },
    }),
  ]);
  const user = await getSessionUser();
  const mentorship = user
    ? await prisma.mentorship.findFirst({ where: { mentorId: mentor.id, menteeId: user.id }, orderBy: { createdAt: "desc" } })
    : null;
  const isSelf = user?.id === mentor.id;
  const hours = describeAvailability(parseAvailability(mentor.availability));
  const full = spacesLeft(mentor.maxMentees, mentor._count.mentorships) === 0;
  const status = mentorship?.status;

  return (
    <PageShell title={mentor.name ?? "Mentor"} back={{ href: "/mentors", label: "All mentors" }}>
      <div className="grid lg:grid-cols-3 gap-8 -mt-2">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6">
              <Avatar name={mentor.name ?? "Mentor"} image={mentor.image} size="lg" />
              <div className="flex-1">
                {mentor.headline && <p className="text-lg text-slate-700 font-medium">{mentor.headline}</p>}
                <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-2">
                  {mentor.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {mentor.location}</span>}
                  {mentor.timezone && <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {mentor.timezone}</span>}
                  {mentor.linkedIn && <a href={mentor.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-trustworthyBlue"><Linkedin className="w-4 h-4" /> LinkedIn</a>}
                  {mentor.github && <a href={mentor.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-trustworthyBlue"><Github className="w-4 h-4" /> GitHub</a>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 text-sm">
                  {[
                    { n: mentor._count.mentoringSessions, label: "sessions held" },
                    { n: menteesAllTime, label: "mentees" },
                    { n: teamsSupported.length, label: "teams supported" },
                    { n: teamsFinished, label: "teams finished" },
                  ].map((x) => (
                    <p key={x.label}><span className="block text-2xl font-bold text-slate-900">{x.n}</span><span className="text-slate-500">{x.label}</span></p>
                  ))}
                </div>
                {signOffs > 0 && <p className="text-sm text-trustworthyBlue font-medium mt-3">Has signed off the work of {signOffs} team member{signOffs === 1 ? "" : "s"}</p>}
              </div>
            </div>
            {mentor.bio && <p className="text-slate-700 mt-6 whitespace-pre-line">{mentor.bio}</p>}
          </Card>
          {mentor.skills.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Can help with</h2>
              <div className="flex flex-wrap gap-2">
                {mentor.skills.map((s) => (
                  <span key={s} className="px-3 py-1 bg-purple-50 text-accentPurple rounded-full text-sm font-medium">{s}</span>
                ))}
              </div>
            </Card>
          )}
        </div>

        <aside>
          <Card className="p-6 space-y-4">
            {isSelf ? (
              <p className="text-slate-600">
                This is your public mentor profile. <Link href="/settings/profile" className="text-trustworthyBlue hover:underline">Edit it</Link> or{" "}
                <Link href="/settings/availability" className="text-trustworthyBlue hover:underline">set your hours</Link>.
              </p>
            ) : status === "matched" ? (
              <>
                <Badge tone="green">Your mentor</Badge>
                <p className="text-sm text-slate-600">Book a 1-on-1, a code review, or a career chat.</p>
                <Link href={`/mentors/${mentor.id}/book`} className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600">
                  <CalendarPlus className="w-5 h-5" /> Book a session
                </Link>
                <Link href="/mentorship/my-mentors" className="block text-center text-sm text-trustworthyBlue hover:underline">See your sessions</Link>
              </>
            ) : status === "requested" ? (
              <>
                <Badge tone={mentorshipStatusLabel.requested!.tone}>Request pending</Badge>
                <p className="text-sm text-slate-600">{mentor.name?.split(" ")[0] ?? "The mentor"} will review your request. Once accepted, you can book sessions here.</p>
              </>
            ) : full ? (
              <>
                <Badge tone="gray">Not taking new mentees</Badge>
                <p className="text-sm text-slate-600">{mentor.name?.split(" ")[0] ?? "This mentor"} is mentoring as many people as they can right now. <Link href="/mentors" className="text-trustworthyBlue hover:underline">Find another mentor</Link>.</p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-slate-900">Work with {mentor.name?.split(" ")[0] ?? "this mentor"}</h2>
                <p className="text-sm text-slate-600">Send a short intro. Once they accept, you can book sessions directly.</p>
                {status === "declined" && <p className="text-sm text-amber-700">Your last request wasn&apos;t accepted. You can try again with more detail on your goals.</p>}
                <Link
                  href={user ? `/mentors/${mentor.id}/request` : `/auth/signin?callbackUrl=/mentors/${mentor.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600"
                >
                  <Send className="w-4 h-4" /> {user ? "Request mentorship" : "Sign in to request"}
                </Link>
              </>
            )}
            {hours.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Usual hours</h3>
                <ul className="text-sm text-slate-600 space-y-0.5">{hours.map((h) => <li key={h}>{h}</li>)}</ul>
              </div>
            )}
          </Card>
          {!isSelf && <div className="mt-3 px-1"><ReportButton targetType="user" targetId={mentor.id} signedIn={!!user} /></div>}
        </aside>
      </div>
    </PageShell>
  );
}
