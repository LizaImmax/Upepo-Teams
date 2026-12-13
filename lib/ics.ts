/** Builds an iCalendar (.ics) file for a mentor session (RFC 5545). */

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

/** Escape text values and fold lines longer than 75 octets. */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (Buffer.byteLength(rest, "utf8") > 75) {
    let cut = 75;
    while (Buffer.byteLength(rest.slice(0, cut), "utf8") > 75) cut--;
    out.push(rest.slice(0, cut));
    rest = " " + rest.slice(cut);
  }
  out.push(rest);
  return out.join("\r\n");
}

export type IcsSession = {
  id: string;
  scheduledAt: Date;
  duration: number;
  topic: string | null;
  status: string;
  meetingUrl: string | null;
  notes: string | null;
  mentorName: string | null;
  menteeName: string | null;
  teamName: string | null;
  updatedAt?: Date;
};

export function sessionIcs(s: IcsSession, appUrl: string): string {
  const end = new Date(s.scheduledAt.getTime() + s.duration * 60_000);
  const title = `Upepo mentor session: ${s.topic ?? "Session"}`;
  const who = [s.mentorName && `Mentor: ${s.mentorName}`, s.menteeName && `Mentee: ${s.menteeName}`, s.teamName && `Team: ${s.teamName}`].filter(Boolean).join("\n");
  const description = [who, s.notes, s.meetingUrl && `Join: ${s.meetingUrl}`, `${appUrl}/mentorship/my-mentors`].filter(Boolean).join("\n\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Upepo Teams//Mentor sessions//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:session-${s.id}@upepo-teams`,
    `DTSTAMP:${stamp(s.updatedAt ?? new Date())}`,
    `DTSTART:${stamp(s.scheduledAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(description)}`,
    ...(s.meetingUrl ? [`LOCATION:${esc(s.meetingUrl)}`, `URL:${esc(s.meetingUrl)}`] : []),
    `STATUS:${s.status === "cancelled" || s.status === "declined" ? "CANCELLED" : s.status === "scheduled" ? "CONFIRMED" : "TENTATIVE"}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Mentor session in 1 hour",
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
