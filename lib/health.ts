// Team health: a traffic light worked out from recent check-ins, so mentors
// hear about a struggling team before it falls apart.

export type HealthLevel = "green" | "yellow" | "red" | "none";

export type HealthInput = {
  status: string; // TeamStatus
  activeSince: Date; // when the team started (createdAt is the best we have)
  memberCount: number;
  checkIns: { healthStatus: string; createdAt: Date; blockers: string | null; authorId: string | null }[];
  now?: Date;
};

export type HealthResult = { level: HealthLevel; reasons: string[] };

const DAY = 864e5;
const rank: Record<HealthLevel, number> = { none: 0, green: 1, yellow: 2, red: 3 };

export function teamHealth({ status, activeSince, memberCount, checkIns, now = new Date() }: HealthInput): HealthResult {
  if (status !== "ACTIVE") return { level: "none", reasons: [] };

  let level: HealthLevel = "green";
  const reasons: string[] = [];
  const raise = (to: HealthLevel, why: string) => {
    if (rank[to] > rank[level]) level = to;
    reasons.push(why);
  };

  const sorted = [...checkIns].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const latest = sorted[0];
  const age = (d: Date) => (now.getTime() - d.getTime()) / DAY;

  if (!latest) {
    const days = Math.floor(age(activeSince));
    if (days > 10) raise("red", `No check-ins in the ${days} days since the team started`);
    else if (days > 7) raise("yellow", "No check-in yet this week");
  } else {
    const days = Math.floor(age(latest.createdAt));
    if (days > 14) raise("red", `No check-in for ${days} days`);
    else if (days > 8) raise("yellow", `Last check-in was ${days} days ago`);
  }

  // Each member's most recent check-in this week counts once.
  const latestByAuthor = new Map<string, string>();
  for (const c of sorted) {
    if (age(c.createdAt) > 7) break;
    const key = c.authorId ?? `anon-${latestByAuthor.size}`;
    if (!latestByAuthor.has(key)) latestByAuthor.set(key, c.healthStatus);
  }
  const reds = [...latestByAuthor.values()].filter((h) => h === "red").length;
  const yellows = [...latestByAuthor.values()].filter((h) => h === "yellow").length;
  if (reds > 0) raise("red", reds === 1 ? "A member says the team needs help" : `${reds} members say the team needs help`);
  else if (yellows > 0) raise("yellow", yellows === 1 ? "A member has some concerns" : `${yellows} members have concerns`);

  // Blockers reported in each of the last two weeks.
  const weekA = sorted.some((c) => age(c.createdAt) <= 7 && c.blockers);
  const weekB = sorted.some((c) => age(c.createdAt) > 7 && age(c.createdAt) <= 14 && c.blockers);
  if (weekA && weekB) raise("yellow", "Blockers reported two weeks running");

  // Participation over the last two weeks (only meaningful once a week has passed).
  if (memberCount >= 2 && age(activeSince) > 7) {
    const authors = new Set(sorted.filter((c) => age(c.createdAt) <= 14 && c.authorId).map((c) => c.authorId));
    if (authors.size < Math.ceil(memberCount / 2)) {
      raise("yellow", `Only ${authors.size} of ${memberCount} members checked in in the last 2 weeks`);
    }
  }

  return { level, reasons };
}

export const healthStyle: Record<HealthLevel, { label: string; cls: string; dot: string }> = {
  green: { label: "On track", cls: "text-green-800 bg-green-50 border-green-200", dot: "bg-green-500" },
  yellow: { label: "Watch", cls: "text-amber-800 bg-amber-50 border-amber-200", dot: "bg-amber-500" },
  red: { label: "Needs help", cls: "text-red-800 bg-red-50 border-red-200", dot: "bg-red-500" },
  none: { label: "Not started", cls: "text-slate-600 bg-slate-50 border-slate-200", dot: "bg-slate-300" },
};
