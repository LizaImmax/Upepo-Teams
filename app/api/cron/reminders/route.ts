import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";
import { teamHealth } from "@/lib/health";
import { alertTeamNeedsHelp } from "@/lib/checkins";
import { checkInHowTo } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

/**
 * Run hourly (Cloudflare Cron Trigger, or any scheduler) with
 * Authorization: Bearer $CRON_SECRET. Each reminder has a dedupe key, so
 * running it more often never double-sends.
 *  - session reminders 24 hours and 1 hour before
 *  - weekly check-in reminders on the configured day (default Friday)
 *  - a daily team health sweep that alerts mentors when a team goes quiet
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const now = new Date();
  const result = { sessionReminders: 0, checkInReminders: 0, healthAlerts: 0 };

  // 1. Session reminders.
  for (const [label, hours] of [["24h", 24], ["1h", 1]] as const) {
    const sessions = await prisma.mentorSession.findMany({
      where: {
        status: "scheduled",
        scheduledAt: { gt: new Date(now.getTime() + (hours - 1) * 36e5), lte: new Date(now.getTime() + hours * 36e5) },
      },
      select: { id: true, topic: true, mentorId: true, menteeId: true, meetingUrl: true, mentor: { select: { name: true } } },
    });
    for (const s of sessions) {
      result.sessionReminders += await notify([s.mentorId, ...(s.menteeId ? [s.menteeId] : [])], {
        kind: "session_reminder",
        title: hours === 24 ? `Mentor session tomorrow: ${s.topic ?? "session"}` : `Mentor session in 1 hour: ${s.topic ?? "session"}`,
        body: s.meetingUrl ? `Join: ${s.meetingUrl}` : `With ${s.mentor.name ?? "your mentor"}.`,
        url: "/mentorship/my-mentors",
        dedupeKey: `session:${s.id}:${label}`,
        whatsapp: true,
      });
    }
  }

  // 2. Weekly check-in reminders (CHECKIN_REMINDER_DAY: 0 = Sunday … 5 = Friday).
  const reminderDay = Number(process.env.CHECKIN_REMINDER_DAY ?? 5);
  const weekKey = isoWeek(now);
  if (now.getUTCDay() === reminderDay && now.getUTCHours() >= 6) {
    const since = new Date(now.getTime() - 6 * 864e5);
    const members = await prisma.teamMember.findMany({
      where: { status: "ACTIVE", team: { status: "ACTIVE" } },
      select: { userId: true, team: { select: { id: true, name: true } } },
    });
    for (const m of members) {
      const done = await prisma.teamCheckIn.findFirst({
        where: { teamId: m.team.id, authorId: m.userId, createdAt: { gte: since } },
        select: { id: true },
      });
      if (done) continue;
      result.checkInReminders += await notify(m.userId, {
        kind: "checkin_reminder",
        title: `Time for your ${m.team.name} check-in`,
        body: `How did this week go? ${checkInHowTo}`,
        url: `/teams/${m.team.id}`,
        dedupeKey: `checkin:${m.team.id}:${weekKey}`,
        whatsapp: true,
      });
    }
  }

  // 3. Health sweep: catches teams that went quiet (no check-in to trigger an alert).
  const teams = await prisma.team.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true, status: true, createdAt: true,
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
      checkIns: { where: { createdAt: { gte: new Date(now.getTime() - 21 * 864e5) } }, select: { healthStatus: true, createdAt: true, blockers: true, authorId: true } },
    },
  });
  for (const t of teams) {
    const h = teamHealth({ status: t.status, activeSince: t.createdAt, memberCount: t._count.members, checkIns: t.checkIns, now });
    if (h.level === "red") {
      await alertTeamNeedsHelp(t.id, h.reasons, `health:${t.id}:${weekKey}`);
      result.healthAlerts++;
    }
  }

  return NextResponse.json(result);
}

function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${Math.ceil(((t.getTime() - y.getTime()) / 864e5 + 1) / 7)}`;
}
