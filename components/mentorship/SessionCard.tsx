import Link from "next/link";
import { Video, Users, CalendarPlus } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { LocalTime } from "../ui/LocalTime";
import { SessionActions } from "./Actions";
import { sessionStatusLabel } from "@/lib/format";

export type SessionRow = {
  id: string;
  scheduledAt: Date;
  duration: number;
  type: string;
  status: string;
  topic: string | null;
  notes: string | null;
  meetingUrl: string | null;
  feedback: string | null;
  mentorId: string;
  mentor: { id: string; name: string | null; image: string | null };
  mentee: { id: string; name: string | null; image: string | null } | null;
  team: { id: string; name: string } | null;
};

export function SessionCard({ s, viewerId }: { s: SessionRow; viewerId: string }) {
  const role = s.mentorId === viewerId ? "mentor" : "mentee";
  const other = role === "mentor" ? s.mentee : s.mentor;
  const started = s.scheduledAt.getTime() <= Date.now();
  const st = sessionStatusLabel[s.status] ?? { label: s.status, tone: "gray" as const };

  return (
    <li className="p-5 flex flex-col sm:flex-row gap-4">
      <Avatar name={other?.name ?? "Member"} image={other?.image} />
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-slate-900">{s.topic ?? "Mentor session"}</p>
          <Badge tone={st.tone}>{st.label}</Badge>
        </div>
        <p className="text-sm text-slate-600">
          <LocalTime date={s.scheduledAt} /> · {s.duration} min · {s.type}
        </p>
        <p className="text-sm text-slate-600">
          {role === "mentor" ? "With mentee " : "With "}
          {role === "mentee" ? <Link href={`/mentors/${s.mentor.id}`} className="text-trustworthyBlue hover:underline">{s.mentor.name}</Link> : other?.name}
          {s.team && <span className="inline-flex items-center gap-1 ml-2 text-slate-500"><Users className="w-3.5 h-3.5" /> {s.team.name}</span>}
        </p>
        {s.notes && <p className="text-sm text-slate-500 whitespace-pre-line">{s.notes}</p>}
        {s.meetingUrl && (s.status === "scheduled" || s.status === "requested") && (
          <a href={s.meetingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-trustworthyBlue hover:underline">
            <Video className="w-4 h-4" /> Join meeting
          </a>
        )}
        {(s.status === "scheduled" || s.status === "requested") && !started && (
          <a href={`/api/sessions/${s.id}/ics`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-trustworthyBlue hover:underline ml-0 sm:ml-4">
            <CalendarPlus className="w-4 h-4" aria-hidden /> Add to calendar
          </a>
        )}
        {s.feedback && <p className="text-sm text-slate-600 italic">Feedback: “{s.feedback}”</p>}
        <div className="pt-2">
          <SessionActions id={s.id} role={role} status={s.status} started={started} meetingUrl={s.meetingUrl} hasFeedback={!!s.feedback} />
        </div>
      </div>
    </li>
  );
}
