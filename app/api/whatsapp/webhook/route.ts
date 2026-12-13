import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCheckIn, currentWeek } from "@/lib/checkins";
import { checkInHowTo, parseCheckInMessage, sendWhatsApp, verifySignature } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

// GET - Meta's one-time webhook verification handshake
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (token && p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === token) {
    return new Response(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

type Inbound = { from: string; type: string; text?: { body: string } };

// POST - incoming messages. A member replies to their reminder with a check-in.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) {
    return new Response("Invalid signature", { status: 401 });
  }
  let payload: { entry?: { changes?: { value?: { messages?: Inbound[] } }[] }[] };
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const messages = payload.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];

  for (const m of messages) {
    try {
      await handleMessage(m);
    } catch (err) {
      console.error("WhatsApp message failed", err);
    }
  }
  // Always 200 so Meta doesn't retry messages we've already handled.
  return NextResponse.json({ ok: true });
}

async function handleMessage(m: Inbound) {
  const phone = `+${m.from}`;
  const reply = (text: string) => sendWhatsApp(phone, text, { reply: true });
  const user = await prisma.user.findUnique({ where: { phone }, select: { id: true, whatsappOptIn: true } });
  if (!user) return reply("This number isn't linked to an Upepo Teams account. Add it under Profile settings to check in by WhatsApp.");

  const body = m.type === "text" ? m.text?.body?.trim() ?? "" : "";
  if (/^(stop|acha)$/i.test(body)) {
    await prisma.user.update({ where: { id: user.id }, data: { whatsappOptIn: false } });
    return reply("You won't get WhatsApp messages from Upepo Teams any more. Turn them back on in Profile settings.");
  }
  if (/^(start|anza)$/i.test(body)) {
    await prisma.user.update({ where: { id: user.id }, data: { whatsappOptIn: true } });
    return reply("WhatsApp reminders are on. " + checkInHowTo);
  }

  const parsed = parseCheckInMessage(body);
  if (!parsed) return reply(checkInHowTo);

  const memberships = await prisma.teamMember.findMany({
    where: { userId: user.id, status: "ACTIVE", team: { status: "ACTIVE" } },
    select: { team: { select: { id: true, name: true, createdAt: true, project: { select: { estimatedWeeks: true } } } } },
  });
  // With several teams, "Team: <name>" picks one; otherwise use the only team.
  const named = body.match(/^\s*team\s*[:\-]\s*(.+)$/im)?.[1]?.trim().toLowerCase();
  const teams = memberships.map((x) => x.team);
  const team = named ? teams.find((t) => t.name.toLowerCase() === named) : teams.length === 1 ? teams[0] : undefined;
  if (!team) {
    if (teams.length === 0) return reply("You're not on an active team right now, so there's nothing to check in to.");
    return reply(`You're on ${teams.length} teams. Add a line "Team: <name>" so we know which one. Your teams: ${teams.map((t) => t.name).join(", ")}`);
  }

  const week = currentWeek(team.createdAt, team.project?.estimatedWeeks ?? 10);
  await createCheckIn(team.id, user.id, { ...parsed, week });
  return reply(`Thanks! Your week ${week} check-in for ${team.name} is saved. 🙌`);
}
