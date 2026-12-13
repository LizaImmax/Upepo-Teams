import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/session";
import { PageShell, Card } from "@/components/PageShell";
import { LocalTime } from "@/components/ui/LocalTime";
import { Badge } from "@/components/ui/Badge";
import { receivedFeedback } from "@/lib/feedback";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your feedback · Upepo Teams" };

export default async function FeedbackPage() {
  const user = await requirePageUser("/feedback");
  const [received, given, reflections] = await Promise.all([
    receivedFeedback(user.id),
    prisma.feedback.findMany({ where: { fromUserId: user.id }, include: { toUser: { select: { name: true } }, team: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.reflection.count({ where: { userId: user.id } }),
  ]);
  const mentor = received.filter((f) => f.type === "mentor");
  const peer = received.filter((f) => f.type !== "mentor");

  return (
    <PageShell title="Your feedback" subtitle="A 360° view: what your mentors and teammates say about working with you. Only you can see this page." width="medium">
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "From mentors", n: mentor.length },
          { label: "From teammates", n: peer.length },
          { label: "Your reflections", n: reflections },
        ].map((s) => (
          <Card key={s.label} className="p-5 text-center">
            <p className="text-3xl font-bold text-slate-900">{s.n}</p>
            <p className="text-sm text-slate-600">{s.label}</p>
          </Card>
        ))}
      </div>

      {received.length === 0 ? (
        <Card className="p-10 text-center">
          <MessageSquareHeart className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden />
          <p className="text-slate-700">No feedback yet. Teammates and mentors can give you feedback from your team&apos;s page once the team is active.</p>
        </Card>
      ) : (
        <div className="space-y-8">
          {[
            { title: "From mentors", items: mentor },
            { title: "From teammates", items: peer },
          ]
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <section key={g.title}>
                <h2 className="text-xl font-bold text-slate-900 mb-3">{g.title}</h2>
                <ul className="space-y-4">
                  {g.items.map((f) => (
                    <li key={f.id}>
                      <Card className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-slate-900">{f.from ? f.from.name : "A teammate"}{f.from?.headline && <span className="font-normal text-slate-500"> · {f.from.headline}</span>}</span>
                          <span className="text-slate-500">
                            {f.team && <Link href={`/teams/${f.team.id}`} className="hover:underline">{f.team.name}</Link>} · <LocalTime date={f.createdAt} withTime={false} />
                          </span>
                        </div>
                        <div><p className="text-sm font-semibold text-green-800">Does well</p><p className="text-slate-700 whitespace-pre-wrap">{f.strengths}</p></div>
                        {f.growthAreas && <div><p className="text-sm font-semibold text-amber-800">To work on</p><p className="text-slate-700 whitespace-pre-wrap">{f.growthAreas}</p></div>}
                        {f.examples && <div><p className="text-sm font-semibold text-slate-800">Example</p><p className="text-slate-700 whitespace-pre-wrap">{f.examples}</p></div>}
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}

      {given.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">Feedback you gave</h2>
          <Card className="divide-y divide-slate-100">
            {given.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-800">{f.toUser.name ?? "Member"}{f.team && <span className="text-slate-500"> · {f.team.name}</span>}</span>
                {f.isAnonymous ? <Badge tone="gray">Anonymous</Badge> : <Badge tone="blue">Signed</Badge>}
              </div>
            ))}
          </Card>
        </section>
      )}
    </PageShell>
  );
}
