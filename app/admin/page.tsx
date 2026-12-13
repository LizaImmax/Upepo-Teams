import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, FolderKanban, UsersRound, CalendarDays, Flag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { SearchBar } from "@/components/SearchBar";
import { RoleSelect } from "@/components/RoleSelect";
import { LocalTime } from "@/components/ui/LocalTime";
import type { Prisma, UserRole } from "@prisma/client";

export const metadata = { title: "Admin · Upepo Teams" };

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: { q?: string; role?: string } }) {
  const admin = await requirePageUser("/admin");
  if (admin.role !== "ADMIN") redirect("/dashboard");

  const q = searchParams.q?.trim();
  const role = ["MEMBER", "MENTOR", "COMPANY", "ADMIN"].includes(searchParams.role ?? "") ? (searchParams.role as UserRole) : undefined;
  const where: Prisma.UserWhereInput = {
    deletedAt: null,
    ...(role && { role }),
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }),
  };

  const [userCount, teamCount, projectCount, sessionCount, users, openReports] = await Promise.all([
    prisma.user.count(),
    prisma.team.count({ where: { status: { in: ["FORMING", "ACTIVE"] } } }),
    prisma.project.count({ where: { isActive: true } }),
    prisma.mentorSession.count({ where: { status: "completed" } }),
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { teamMemberships: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.report.count({ where: { status: "open" } }),
  ]);

  const stats = [
    { label: "Users", value: userCount, icon: Users },
    { label: "Active teams", value: teamCount, icon: UsersRound },
    { label: "Live projects", value: projectCount, icon: FolderKanban },
    { label: "Sessions held", value: sessionCount, icon: CalendarDays },
  ];

  return (
    <PageShell
      title="Admin"
      subtitle="Platform overview and user roles. Make someone a Mentor to list them in the mentor directory."
      actions={
        <Link href="/admin/reports" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50">
          <Flag className="w-4 h-4" aria-hidden /> Reports{openReports > 0 && <span className="ml-1 px-2 py-0.5 rounded-full bg-red-600 text-white text-xs">{openReports}</span>}
        </Link>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <s.icon className="w-6 h-6 text-trustworthyBlue mb-3" />
            <p className="text-3xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </Card>
        ))}
      </div>

      <SearchBar
        placeholder="Search users by name or email"
        q={q}
        filters={[{ name: "role", value: role, options: [{ value: "", label: "All roles" }, { value: "MEMBER", label: "Members" }, { value: "MENTOR", label: "Mentors" }, { value: "COMPANY", label: "Companies" }, { value: "ADMIN", label: "Admins" }] }]}
      />

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Teams</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3 font-medium">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3 font-medium text-slate-900">{u.name ?? "—"}</td>
                <td className="px-5 py-3 text-slate-600">{u.email}</td>
                <td className="px-5 py-3 text-slate-600">{u._count.teamMemberships}</td>
                <td className="px-5 py-3 text-slate-600"><LocalTime date={u.createdAt} withTime={false} /></td>
                <td className="px-5 py-3"><RoleSelect userId={u.id} role={u.role} disabled={u.id === admin.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="p-6 text-center text-slate-500">No users match.</p>}
      </Card>
    </PageShell>
  );
}
