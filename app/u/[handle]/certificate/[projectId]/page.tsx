import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifiedRecord } from "@/lib/portfolio";
import { PrintButton } from "@/components/ui/PrintButton";

export const dynamic = "force-dynamic";

async function load(handle: string, projectId: string) {
  const user = await prisma.user.findFirst({ where: { handle: handle.toLowerCase(), hiddenAt: null, deletedAt: null }, select: { id: true, name: true, handle: true } });
  if (!user) return null;
  const project = await prisma.portfolioProject.findFirst({ where: { id: projectId, userId: user.id, isPublic: true } });
  if (!project?.teamId) return null;
  const record = await verifiedRecord(user.id, project.teamId);
  // Certificates are only for finished, mentor-verified team projects.
  if (!record?.verified || record.team.status !== "COMPLETED") return null;
  return { user, project, record };
}

export async function generateMetadata({ params }: { params: { handle: string; projectId: string } }): Promise<Metadata> {
  const d = await load(params.handle, params.projectId);
  if (!d) return { title: "Certificate not found" };
  const title = `${d.user.name} completed ${d.record.team.project?.title ?? d.project.title} · Upepo Teams`;
  return { title, openGraph: { title, description: `Verified by ${d.record.mentorSignOffs[0]?.author.name ?? "an Upepo mentor"}` } };
}

export default async function CertificatePage({ params }: { params: { handle: string; projectId: string } }) {
  const d = await load(params.handle, params.projectId);
  if (!d) notFound();
  const { user, project, record } = d;
  const mentor = record.mentorSignOffs[0]!;
  const mates = Math.max(0, record.team._count.members - 1);
  const finished = record.team.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 print:p-0">
      <div className="flex justify-end mb-4 print:hidden"><PrintButton /></div>
      <article className="relative bg-white border-[10px] border-double border-trustworthyBlue/70 rounded-lg p-8 sm:p-14 text-center shadow-sm print:shadow-none">
        <p className="uppercase tracking-[0.3em] text-sm text-slate-500">Upepo Teams</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4">Certificate of team project completion</h1>
        <p className="mt-8 text-slate-600">This certifies that</p>
        <p className="text-3xl sm:text-4xl font-bold text-trustworthyBlue mt-2">{user.name}</p>
        <p className="mt-6 text-slate-600">served as <strong className="text-slate-900">{record.role}</strong> on team <strong className="text-slate-900">{record.team.name}</strong>, delivering</p>
        <p className="text-2xl font-semibold text-slate-900 mt-2">{record.team.project?.title ?? project.title}</p>
        {record.team.project?.companyName && <p className="text-slate-600 mt-1">a brief from {record.team.project.companyName}</p>}
        <p className="mt-6 text-slate-600 max-w-2xl mx-auto">
          {mates > 0 ? `with ${mates} teammate${mates === 1 ? "" : "s"}, ` : ""}over {record.weeksCheckedIn} week{record.weeksCheckedIn === 1 ? "" : "s"} of logged check-ins.
        </p>
        <blockquote className="mt-8 italic text-slate-700 max-w-2xl mx-auto">&ldquo;{mentor.statement}&rdquo;</blockquote>
        <div className="mt-10 grid sm:grid-cols-2 gap-8 text-sm">
          <div>
            <p className="font-semibold text-slate-900 border-t border-slate-300 pt-2">{mentor.author.name}</p>
            <p className="text-slate-500">{mentor.author.headline ?? "Upepo mentor"}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900 border-t border-slate-300 pt-2">{finished}</p>
            <p className="text-slate-500">Date completed</p>
          </div>
        </div>
        <p className="mt-10 text-xs text-slate-400">Check this certificate at /u/{user.handle}/certificate/{project.id}</p>
      </article>
    </div>
  );
}
