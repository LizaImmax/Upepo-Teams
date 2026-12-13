// Suggests teams to a member, favouring teams that are missing the member's
// skills, so teams end up balanced rather than four front-end developers.

const norm = (s: string) => s.trim().toLowerCase();

export type MatchUser = {
  skills: string[];
  interests: string[];
  timezone: string | null;
  hoursPerWeek: number | null;
};

export type MatchTeam = {
  requiredSkills: string[];
  preferredTimezone: string | null;
  maxMembers: number;
  members: { user: { skills: string[] } }[];
  project?: { skillsToLearn: string[]; techStack: string[] } | null;
};

/** Required skills that no current member lists. */
export function skillGaps(team: Pick<MatchTeam, "requiredSkills" | "members">): string[] {
  const have = new Set(team.members.flatMap((m) => m.user.skills.map(norm)));
  return team.requiredSkills.filter((s) => !have.has(norm(s)));
}

/** Parses "UTC+3", "GMT-5", "EAT" or an IANA name into an hour offset where possible. */
export function tzOffset(tz: string | null | undefined): number | null {
  if (!tz) return null;
  const m = tz.match(/(?:utc|gmt)\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?/i);
  if (m) return (m[1] === "-" ? -1 : 1) * (Number(m[2]) + Number(m[3] ?? 0) / 60);
  if (/^(utc|gmt)$/i.test(tz.trim())) return 0;
  const known: Record<string, number> = { eat: 3, cat: 2, wat: 1, sast: 2, gmt: 0, cet: 1, ist: 5.5 };
  if (known[norm(tz)] !== undefined) return known[norm(tz)]!;
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(new Date());
    const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    return tzOffset(name.replace("GMT", "UTC")) ?? (name === "GMT" ? 0 : null);
  } catch {
    return null;
  }
}

export function matchTeam(user: MatchUser, team: MatchTeam): { score: number; reasons: string[]; fills: string[] } {
  const reasons: string[] = [];
  const mine = new Set(user.skills.map(norm));
  const gaps = skillGaps(team);
  const fills = gaps.filter((g) => mine.has(norm(g)));
  const overlap = team.requiredSkills.filter((s) => mine.has(norm(s)));

  let score = 0;
  if (gaps.length > 0 && fills.length > 0) {
    score += 50 * Math.min(1, fills.length / Math.min(gaps.length, 3));
    reasons.push(`They still need ${fills.slice(0, 3).join(", ")}, which you have`);
  } else if (overlap.length > 0) {
    score += 20;
    reasons.push(`You share skills with the team: ${overlap.slice(0, 3).join(", ")}`);
  }

  const a = tzOffset(user.timezone);
  const b = tzOffset(team.preferredTimezone);
  if (a !== null && b !== null) {
    const diff = Math.abs(a - b);
    if (diff <= 1) {
      score += 20;
      reasons.push("Same working hours as the team");
    } else if (diff <= 3) score += 10;
  } else {
    score += 8;
  }

  const learn = new Set([...(team.project?.skillsToLearn ?? []), ...(team.project?.techStack ?? [])].map(norm));
  const wants = user.interests.filter((i) => learn.has(norm(i)));
  if (wants.length > 0) {
    score += 15;
    reasons.push(`You'd get to work on ${wants.slice(0, 2).join(" and ")}`);
  }

  if (user.hoursPerWeek == null) score += 5;
  else if (user.hoursPerWeek >= 5) score += 10;

  const spots = team.maxMembers - team.members.length;
  if (spots > 0) score += 5;

  return { score: Math.round(Math.min(100, score)), reasons, fills };
}
