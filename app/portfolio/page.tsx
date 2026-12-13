import Link from "next/link";
import { Briefcase, Plus, ExternalLink, Github, Pencil, EyeOff, Star, BadgeCheck, Share2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "My portfolio · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const user = await requirePageUser("/portfolio");
  const [profile, items, teamsDone] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id }, select: { name: true, image: true, headline: true, bio: true, skills: true, certifications: true, github: true, linkedIn: true, handle: true } }),
    prisma.portfolioProject.findMany({ where: { userId: user.id }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
    prisma.teamMember.count({ where: { userId: user.id } }),
  ]);
  const signedOffTeams = new Set(
    (await prisma.endorsement.findMany({ where: { subjectId: user.id, kind: "mentor" }, select: { teamId: true } })).map((e) => e.teamId)
  );
  const allSkills = Array.from(new Set([...(profile?.skills ?? []), ...items.flatMap((i) => i.skills)]));

  return (
    <div>
      <section className="bg-gradient-to-br from-trustworthyBlue to-upepo-teal text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="ring-4 ring-white/30 rounded-full"><Avatar name={profile?.name ?? "You"} image={profile?.image} size="lg" /></div>
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl font-bold">{profile?.name ?? "Your portfolio"}</h1>
            {profile?.headline && <p className="text-white/90 text-lg mt-1">{profile.headline}</p>}
            {profile?.bio && <p className="text-white/80 mt-3 max-w-2xl">{profile.bio}</p>}
            <div className="flex gap-6 mt-4 text-sm">
              <span><strong className="text-xl">{items.length}</strong> projects</span>
              <span><strong className="text-xl">{teamsDone}</strong> teams</span>
              <span><strong className="text-xl">{allSkills.length}</strong> skills</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {profile?.handle ? (
              <Link href={`/u/${profile.handle}`} className="inline-flex items-center gap-2 px-4 py-2 bg-white text-trustworthyBlue rounded-lg font-semibold text-sm hover:bg-white/90"><Share2 className="w-4 h-4" /> View public page</Link>
            ) : (
              <Link href="/settings/profile" className="inline-flex items-center gap-2 px-4 py-2 bg-white text-trustworthyBlue rounded-lg font-semibold text-sm hover:bg-white/90"><Share2 className="w-4 h-4" /> Get a shareable link</Link>
            )}
            <Link href="/settings/profile" className="px-4 py-2 bg-white/15 hover:bg-white/25 rounded-lg font-semibold text-sm text-center">Edit profile</Link>
          </div>
        </div>
      </section>

      <PageShell
        title="Case studies"
        subtitle="Problem → Solution → Impact. This is what employers read."
        actions={
          <Link href="/portfolio/add" className="inline-flex items-center gap-2 px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
            <Plus className="w-4 h-4" /> Add project
          </Link>
        }
      >
        {items.length === 0 ? (
          <EmptyState icon={Briefcase} title="Your portfolio is empty" body="Add the projects you've shipped with your team. A strong case study beats a certificate." action={{ href: "/portfolio/add", label: "Add your first project" }} />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {items.map((p) => (
              <Card key={p.id} className="overflow-hidden flex flex-col">
                {p.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="w-full h-44 object-cover" />
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{p.title}</h2>
                      {p.teamId && signedOffTeams.has(p.teamId) && (
                        <p className="text-sm text-trustworthyBlue font-medium flex items-center gap-1 mt-1"><BadgeCheck className="w-4 h-4" /> Verified by a mentor</p>
                      )}
                      {p.teamId && !signedOffTeams.has(p.teamId) && <p className="text-sm text-slate-500 mt-1">Linked to your team · awaiting mentor sign-off</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-slate-400">
                      {p.featured && <Star className="w-4 h-4 text-amber-500" aria-label="Featured" />}
                      {!p.isPublic && <EyeOff className="w-4 h-4" aria-label="Private" />}
                      <Link href={`/portfolio/${p.id}/edit`} aria-label={`Edit ${p.title}`} className="p-1 hover:text-slate-700"><Pencil className="w-4 h-4" /></Link>
                    </div>
                  </div>
                  {p.myRole && <p className="text-sm text-slate-500 mb-2">{p.myRole}</p>}
                  <p className="text-slate-600 mb-4">{p.description}</p>
                  {(p.problem || p.solution || p.results) && (
                    <dl className="space-y-2 text-sm mb-4">
                      {p.problem && <div><dt className="font-semibold text-slate-800">Problem</dt><dd className="text-slate-600">{p.problem}</dd></div>}
                      {p.solution && <div><dt className="font-semibold text-slate-800">Solution</dt><dd className="text-slate-600">{p.solution}</dd></div>}
                      {p.results && <div><dt className="font-semibold text-slate-800">Impact</dt><dd className="text-slate-600">{p.results}</dd></div>}
                    </dl>
                  )}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {[...p.techStack, ...p.skills].slice(0, 8).map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">{s}</span>
                    ))}
                  </div>
                  <div className="mt-auto flex gap-4 text-sm font-semibold">
                    {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-trustworthyBlue hover:underline"><ExternalLink className="w-4 h-4" /> Live demo</a>}
                    {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-700 hover:underline"><Github className="w-4 h-4" /> Code</a>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {allSkills.length > 0 && (
          <Card className="p-6 mt-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((s) => <span key={s} className="px-3 py-1 bg-blue-50 text-trustworthyBlue rounded-full text-sm font-medium">{s}</span>)}
            </div>
          </Card>
        )}
      </PageShell>
    </div>
  );
}
