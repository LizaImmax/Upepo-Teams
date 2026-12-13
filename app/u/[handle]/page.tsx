import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Building2, CalendarCheck, ExternalLink, Github, Linkedin, MapPin, Award, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { verifiedRecord } from "@/lib/portfolio";
import { Card } from "@/components/PageShell";
import { Avatar } from "@/components/ui/Avatar";
import { ReportButton } from "@/components/moderation/ReportButton";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const getProfile = (handle: string) =>
  prisma.user.findFirst({
    where: { handle: handle.toLowerCase(), hiddenAt: null, deletedAt: null },
    select: {
      id: true, name: true, image: true, headline: true, bio: true, location: true, linkedIn: true, github: true,
      skills: true, lookingForJob: true, handle: true,
      portfolioProjects: { where: { isPublic: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
    },
  });

export async function generateMetadata({ params }: { params: { handle: string } }): Promise<Metadata> {
  const p = await getProfile(params.handle);
  if (!p) return { title: "Profile not found · Upepo Teams" };
  const title = `${p.name ?? p.handle} · Upepo Teams`;
  const description = p.headline ?? `Verified team projects by ${p.name ?? p.handle} on Upepo Teams.`;
  return { title, description, openGraph: { title, description, type: "profile" }, twitter: { card: "summary", title, description } };
}

export default async function PublicProfilePage({ params }: { params: { handle: string } }) {
  const p = await getProfile(params.handle);
  if (!p) notFound();

  const records = await Promise.all(p.portfolioProjects.map((pp) => (pp.teamId ? verifiedRecord(p.id, pp.teamId) : null)));
  const projects = p.portfolioProjects.map((pp, i) => ({ ...pp, record: records[i] }));
  const verifiedCount = projects.filter((x) => x.record?.verified).length;
  const weeks = projects.reduce((n, x) => n + (x.record?.weeksCheckedIn ?? 0), 0);
  const viewer = await getSessionUser();
  const teamsCount = await prisma.teamMember.count({ where: { userId: p.id, status: { in: ["ACTIVE", "COMPLETED"] } } });

  return (
    <div>
      <section className="bg-gradient-to-br from-trustworthyBlue to-upepo-teal text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="ring-4 ring-white/30 rounded-full"><Avatar name={p.name ?? p.handle ?? "?"} image={p.image} size="lg" /></div>
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl font-bold">{p.name ?? p.handle}</h1>
            {p.headline && <p className="text-white/90 text-lg mt-1">{p.headline}</p>}
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-white/85">
              {p.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {p.location}</span>}
              {p.linkedIn && <a href={p.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline"><Linkedin className="w-4 h-4" /> LinkedIn</a>}
              {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline"><Github className="w-4 h-4" /> GitHub</a>}
              {p.lookingForJob && <span className="px-2 py-0.5 rounded-full bg-white/20 font-semibold">Open to work</span>}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: BadgeCheck, n: verifiedCount, label: "mentor-verified projects" },
            { icon: Users, n: teamsCount, label: "Upepo teams" },
            { icon: CalendarCheck, n: weeks, label: "weekly check-ins" },
          ].map(({ icon: Icon, n, label }) => (
            <Card key={label} className="p-4 sm:p-5 text-center">
              <Icon className="w-5 h-5 mx-auto text-trustworthyBlue" />
              <p className="text-2xl font-bold text-slate-900 mt-1">{n}</p>
              <p className="text-xs sm:text-sm text-slate-500">{label}</p>
            </Card>
          ))}
        </div>

        {p.bio && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">About</h2>
            <p className="text-slate-700 whitespace-pre-line">{p.bio}</p>
          </Card>
        )}

        <section className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Projects</h2>
          {projects.length === 0 && <p className="text-slate-500">No public projects yet.</p>}
          {projects.map((x) => (
            <Card key={x.id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{x.title}</h3>
                  {x.record ? (
                    <p className="text-sm text-slate-600 mt-1">
                      {x.record.role} on team <strong>{x.record.team.name}</strong>
                      {x.record.team.project?.companyName ? ` · brief from ${x.record.team.project.companyName}` : ""}
                    </p>
                  ) : (
                    x.myRole && <p className="text-sm text-slate-600 mt-1">{x.myRole}</p>
                  )}
                </div>
                {x.record?.verified && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-trustworthyBlue text-sm font-semibold ring-1 ring-blue-200">
                    <BadgeCheck className="w-4 h-4" /> Verified by a mentor
                  </span>
                )}
              </div>
              <p className="text-slate-700 mt-3">{x.description}</p>
              {(x.problem || x.solution || x.results) && (
                <dl className="grid sm:grid-cols-3 gap-4 mt-4 text-sm">
                  {x.problem && <div><dt className="font-semibold text-slate-800">Problem</dt><dd className="text-slate-600">{x.problem}</dd></div>}
                  {x.solution && <div><dt className="font-semibold text-slate-800">Solution</dt><dd className="text-slate-600">{x.solution}</dd></div>}
                  {x.results && <div><dt className="font-semibold text-slate-800">Impact</dt><dd className="text-slate-600">{x.results}</dd></div>}
                </dl>
              )}

              {x.record && (x.record.mentorSignOffs.length > 0 || x.record.orgFeedback.length > 0 || x.record.checkIns.length > 0) && (
                <div className="mt-5 border-t border-slate-100 pt-5 space-y-4">
                  {x.record.mentorSignOffs.map((e) => (
                    <blockquote key={e.id} className="flex gap-3">
                      <BadgeCheck className="w-5 h-5 text-trustworthyBlue shrink-0 mt-0.5" />
                      <div>
                        <p className="text-slate-700">&ldquo;{e.statement}&rdquo;</p>
                        <footer className="text-sm text-slate-500 mt-1">{e.author.name ?? "Mentor"}{e.author.headline ? `, ${e.author.headline}` : ""} · Upepo mentor</footer>
                      </div>
                    </blockquote>
                  ))}
                  {x.record.orgFeedback.map((e) => (
                    <blockquote key={e.id} className="flex gap-3">
                      <Building2 className="w-5 h-5 text-accentPurple shrink-0 mt-0.5" />
                      <div>
                        <p className="text-slate-700">&ldquo;{e.statement}&rdquo;</p>
                        <footer className="text-sm text-slate-500 mt-1">{e.author.name ?? "The organisation"}{x.record!.team.project?.companyName ? `, ${x.record!.team.project.companyName}` : ""} · on the whole team</footer>
                      </div>
                    </blockquote>
                  ))}
                  {x.record.checkIns.length > 0 && (
                    <details className="text-sm">
                      <summary className="cursor-pointer font-medium text-slate-700">Weekly log · {x.record.weeksCheckedIn} week{x.record.weeksCheckedIn === 1 ? "" : "s"} of check-ins</summary>
                      <ol className="mt-3 space-y-2 border-l-2 border-slate-200 pl-4">
                        {x.record.checkIns.map((c, i) => (
                          <li key={i}><span className="font-semibold text-slate-800">Week {c.week}:</span> <span className="text-slate-600">{c.accomplished}</span></li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-5 text-sm font-semibold">
                {x.demoUrl && <a href={x.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-trustworthyBlue hover:underline"><ExternalLink className="w-4 h-4" /> Live demo</a>}
                {x.githubUrl && <a href={x.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-700 hover:underline"><Github className="w-4 h-4" /> Code</a>}
                {x.record?.verified && x.record.team.status === "COMPLETED" && (
                  <Link href={`/u/${p.handle}/certificate/${x.id}`} className="inline-flex items-center gap-1 text-accentPurple hover:underline"><Award className="w-4 h-4" /> Certificate</Link>
                )}
              </div>
              {[...x.techStack, ...x.skills].length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {[...new Set([...x.techStack, ...x.skills])].map((s) => <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">{s}</span>)}
                </div>
              )}
            </Card>
          ))}
        </section>

        {p.skills.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">{p.skills.map((s) => <span key={s} className="px-3 py-1 bg-blue-50 text-trustworthyBlue rounded-full text-sm font-medium">{s}</span>)}</div>
          </Card>
        )}

        <p className="text-center text-sm text-slate-500">
          &ldquo;Verified&rdquo; means an Upepo mentor who worked with this person&apos;s team confirmed their role and work. <Link href="/about" className="underline">About Upepo Teams</Link>
        </p>
        {viewer?.id !== p.id && <div className="flex justify-center"><ReportButton targetType="user" targetId={p.id} label="Report this profile" signedIn={!!viewer} /></div>}
      </div>
    </div>
  );
}
