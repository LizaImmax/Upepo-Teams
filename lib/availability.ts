import { z } from "zod";

/**
 * A mentor's weekly availability, stored in their own local time.
 * day: 0 = Sunday … 6 = Saturday. start/end: minutes after midnight.
 */
export const availabilitySchema = z
  .object({
    tzOffset: z.number().min(-12).max(14),
    windows: z
      .array(
        z.object({
          day: z.number().int().min(0).max(6),
          start: z.number().int().min(0).max(1440),
          end: z.number().int().min(0).max(1440),
        }).refine((w) => w.end > w.start, "end must be after start")
      )
      .max(28),
  });

export type Availability = z.infer<typeof availabilitySchema>;

export function parseAvailability(raw: unknown): Availability | null {
  const r = availabilitySchema.safeParse(raw);
  return r.success && r.data.windows.length > 0 ? r.data : null;
}

/** True when the whole session [start, start + duration) sits inside one window. */
export function fitsAvailability(av: Availability | null, start: Date, durationMin: number): boolean {
  if (!av) return true; // no availability set: any time is fine
  const local = new Date(start.getTime() + av.tzOffset * 3600_000);
  const day = local.getUTCDay();
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  return av.windows.some((w) => w.day === day && minute >= w.start && minute + durationMin <= w.end);
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function fmtMinutes(m: number) {
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function fmtOffset(h: number) {
  const sign = h < 0 ? "-" : "+";
  const a = Math.abs(h);
  return `UTC${sign}${Math.floor(a)}${a % 1 ? ":" + String(Math.round((a % 1) * 60)).padStart(2, "0") : ""}`;
}

/** One line per day, e.g. "Mon 18:00–21:00 (UTC+3)". */
export function describeAvailability(av: Availability | null): string[] {
  if (!av) return [];
  return [...av.windows]
    .sort((a, b) => a.day - b.day || a.start - b.start)
    .map((w) => `${DAY_NAMES[w.day].slice(0, 3)} ${fmtMinutes(w.start)}–${fmtMinutes(w.end)} (${fmtOffset(av.tzOffset)})`);
}

/** Number of matched mentees still allowed, or null when the mentor set no limit. */
export function spacesLeft(maxMentees: number | null | undefined, matched: number): number | null {
  if (maxMentees == null) return null;
  return Math.max(0, maxMentees - matched);
}
