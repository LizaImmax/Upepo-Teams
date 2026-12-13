import Link from "next/link";
import { GraduationCap, Users, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Find a mentor · Upepo Teams", description: "Working professionals who guide Upepo teams and members." };

export const dynamic = "force-dynamic";

export default async function MentorsPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const where: Prisma.UserWhereInput = {
    role: "MENTOR",
    deletedAt: null,
    hiddenAt: null,
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { headline: { contains: q, mode: "insensitive" } },
        { bio: { contains: q, mode: "insensitive" } },
        { skills: { hasSome: [q, q.toLowerCase(), q[0]!.toUpperCase() + q.slice(1)] } },
      ],
    }),
  };
  const mentors = await prisma.user.findMany({
    where,
    select: {
      id: true, name: true, image: true, headline: true, bio: true, skills: true, location: true,
      _count: { select: { mentorships: { where: { status: "matched" } }, mentoringSessions: { where: { status: "completed" } } } },
    },
    orderBy: { createdAt: "asc" },
    take: 60,
  });

  return (
    <PageShell
      title="Guided by those who believe in you"
      subtitle="Connect with mentors who'll help you go from learning to doing, whether your next step is a job or your own venture."
    >
      <SearchBar placeholder="Search mentors by name or expertise" q={q} />
      {mentors.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title={q ? "No mentors match your search" : "Mentors are joining soon"}
          body={q ? "Try a broader skill, like “React” or “Cloud”." : "Experienced practitioner who wants to give back? Reach out and we'll set you up as a mentor."}
          action={q ? undefined : { href: "mailto:upepoecosystem@gmail.com?subject=Becoming%20a%20mentor", label: "Become a mentor" }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((m) => (
            <Link key={m.id} href={`/mentors/${m.id}`} className="group bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-trustworthyBlue/50 transition flex flex-col">
              <div className="flex items-center gap-4 mb-4">
                <Avatar name={m.name ?? "Mentor"} image={m.image} size="md" />
                <div className="min-w-0">
                  <h2 className="font-bold text-slate-900 group-hover:text-trustworthyBlue truncate">{m.name}</h2>
                  {m.headline && <p className="text-sm text-slate-600 truncate">{m.headline}</p>}
                  {m.location && <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{m.location}</p>}
                </div>
              </div>
              {m.bio && <p className="text-sm text-slate-600 line-clamp-3 mb-4">{m.bio}</p>}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {m.skills.slice(0, 5).map((s) => (
                  <span key={s} className="px-2 py-0.5 bg-purple-50 text-accentPurple rounded text-xs font-medium">{s}</span>
                ))}
              </div>
              <div className="mt-auto pt-4 border-t border-slate-100 text-sm text-slate-600 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {m._count.mentorships} active mentee{m._count.mentorships === 1 ? "" : "s"}</span>
                <span>{m._count.mentoringSessions} sessions held</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
