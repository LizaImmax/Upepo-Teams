// Unit tests for rate limiting, availability, calendar files, handles and Turnstile.
// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { LIMITS, clientIp, hit, resetAll } from "../lib/ratelimit";
import { describeAvailability, fitsAvailability, fmtOffset, spacesLeft } from "../lib/availability";
import { sessionIcs } from "../lib/ics";
import { handleNotAllowed } from "../lib/profile";
import { reportSchema } from "../lib/moderation-shared";
import { verifyTurnstile } from "../lib/turnstile";

test("rate limit: blocks after the limit and resets after the window", () => {
  resetAll();
  const lim = { limit: 3, windowMs: 1000 };
  const t0 = 1_000_000;
  assert.equal(hit("k", lim, t0).ok, true);
  assert.equal(hit("k", lim, t0).ok, true);
  assert.equal(hit("k", lim, t0).ok, true);
  const blocked = hit("k", lim, t0 + 10);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.retryAfter, 1);
  assert.equal(hit("k", lim, t0 + 1001).ok, true);
  assert.equal(hit("other", lim, t0).ok, true);
});

test("rate limit: RATE_LIMIT_MULTIPLIER raises per-IP limits only", () => {
  resetAll();
  process.env.RATE_LIMIT_MULTIPLIER = "10";
  try {
    for (let i = 0; i < 6; i++) assert.equal(hit("email", LIMITS.signinPerEmail, 0).ok, i < 5);
    for (let i = 0; i < 50; i++) assert.equal(hit("ip", LIMITS.signupPerIp, 0).ok, true);
  } finally {
    delete process.env.RATE_LIMIT_MULTIPLIER;
  }
});

test("client IP: trusts only the configured proxy header", () => {
  const h = new Headers({ "cf-connecting-ip": "6.6.6.6", "x-real-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9, 10.0.0.1" });
  assert.equal(clientIp(h), "1.2.3.4");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" })), "9.9.9.9");
  process.env.CLIENT_IP_HEADER = "cf-connecting-ip";
  try {
    assert.equal(clientIp(h), "6.6.6.6");
    assert.equal(clientIp({ "cf-connecting-ip": "5.5.5.5" }), "5.5.5.5");
  } finally {
    delete process.env.CLIENT_IP_HEADER;
  }
  assert.equal(clientIp(undefined), "unknown");
});

test("availability: sessions must sit inside a window in the mentor's time zone", () => {
  // Mondays 18:00–21:00 in UTC+3 = 15:00–18:00 UTC
  const av = { tzOffset: 3, windows: [{ day: 1, start: 18 * 60, end: 21 * 60 }] };
  const mon = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 14, h, m)); // 14 Dec 2026 is a Monday
  assert.equal(fitsAvailability(av, mon(15), 60), true);
  assert.equal(fitsAvailability(av, mon(17), 60), true);
  assert.equal(fitsAvailability(av, mon(17, 30), 60), false, "runs past the end");
  assert.equal(fitsAvailability(av, mon(14, 30), 30), false, "starts before");
  assert.equal(fitsAvailability(av, new Date(Date.UTC(2026, 11, 15, 15)), 30), false, "Tuesday");
  assert.equal(fitsAvailability(null, mon(3), 60), true, "no availability = any time");
  // Late-night window crossing into the next UTC day
  const west = { tzOffset: -5, windows: [{ day: 1, start: 20 * 60, end: 23 * 60 }] }; // Mon 20:00 UTC-5 = Tue 01:00 UTC
  assert.equal(fitsAvailability(west, new Date(Date.UTC(2026, 11, 15, 1)), 60), true);
  assert.deepEqual(describeAvailability(av), ["Mon 18:00–21:00 (UTC+3)"]);
  assert.equal(fmtOffset(5.5), "UTC+5:30");
  assert.equal(fmtOffset(-3), "UTC-3");
});

test("availability: mentee spaces", () => {
  assert.equal(spacesLeft(null, 10), null);
  assert.equal(spacesLeft(3, 1), 2);
  assert.equal(spacesLeft(2, 5), 0);
});

test("ics: valid calendar file with escaped text and folded lines", () => {
  const ics = sessionIcs(
    {
      id: "abc", scheduledAt: new Date("2026-12-14T15:00:00Z"), duration: 45, status: "scheduled",
      topic: "Review; deploy, plan", meetingUrl: "https://meet.example.com/x", notes: "Bring the repo\nand questions " + "x".repeat(120),
      mentorName: "Lindiwe", menteeName: "Test", teamName: null,
    },
    "https://teams.example.com"
  );
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /DTSTART:20261214T150000Z/);
  assert.match(ics, /DTEND:20261214T154500Z/);
  assert.match(ics, /SUMMARY:Upepo mentor session: Review\; deploy\\, plan/);
  assert.match(ics, /STATUS:CONFIRMED/);
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`);
});

test("handles: reserved, staff-like and offensive handles are refused", () => {
  for (const h of ["admin", "upepo-official", "support-team", "f-u-c-k", "privacy"]) assert.equal(handleNotAllowed(h), true, h);
  for (const h of ["amina-otieno", "kofi", "dev-123"]) assert.equal(handleNotAllowed(h), false, h);
});

test("reports: only known targets and reasons", () => {
  assert.equal(reportSchema.safeParse({ targetType: "user", targetId: "x", reason: "spam" }).success, true);
  assert.equal(reportSchema.safeParse({ targetType: "planet", targetId: "x", reason: "spam" }).success, false);
  assert.equal(reportSchema.safeParse({ targetType: "user", targetId: "x", reason: "meh" }).success, false);
});

test("turnstile: off without a secret, and a missing token fails when on", async () => {
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.equal(await verifyTurnstile(undefined), true);
  process.env.TURNSTILE_SECRET_KEY = "x";
  try {
    assert.equal(await verifyTurnstile(undefined), false);
  } finally {
    delete process.env.TURNSTILE_SECRET_KEY;
  }
});
