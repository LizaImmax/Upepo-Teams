import { Users, MapPin, Briefcase } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Prisma } from "@prisma/client";

export const metadata = { title: "Members · Upepo Teams" };

export const dynamic = "force-dynamic";

// Community directory. Emails are intentionally not shown: members contact each other through teams.
export default async function UsersPage({ searchParams }: { searchParams: { q?: string } }) {
  await requirePageUser("/users");
  const q = searchParams.q?.trim();
  const where: Prisma.UserWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { headline: { contains: q, mode: "insensitive" } }, { skills: { hasSome: [q, q.toLowerCase(), q[0]!.toUpperCase() + q.slice(1)] } }] }
    : {};
  const users = await prisma.user.findMany({
    where,
    select: { id: true, name: true, image: true, headline: true, location: true, skills: true, lookingForJob: true },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return (
    <PageShell title="Community" subtitle="Builders, mentors and teams on Upepo.">
      <SearchBar placeholder="Search by name, headline or skill" q={q} />
      {users.length === 0 ? (
        <EmptyState icon={Users} title="No one matches that search" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u) => (
            <div key={u.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <Avatar name={u.name ?? "Member"} image={u.image} />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{u.name ?? "Member"}</p>
                  {u.headline && <p className="text-sm text-slate-500 truncate">{u.headline}</p>}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-3">
                {u.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{u.location}</span>}
                {u.lookingForJob && <span className="flex items-center gap-1 text-green-700"><Briefcase className="w-3 h-3" />Open to work</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.skills.slice(0, 6).map((s) => <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
