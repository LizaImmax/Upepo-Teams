// Unit tests for the pure logic behind team health, matching and WhatsApp
// check-ins. Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { teamHealth } from "../lib/health";
import { matchTeam, skillGaps, tzOffset } from "../lib/matching";
import { normalisePhone, parseCheckInMessage } from "../lib/whatsapp";

const now = new Date("2026-12-13T12:00:00Z");
const daysAgo = (d: number) => new Date(now.getTime() - d * 864e5);
const ci = (d: number, healthStatus = "green", authorId = "a", blockers: string | null = null) => ({ createdAt: daysAgo(d), healthStatus, authorId, blockers });

test("health: forming teams have no health", () => {
  assert.equal(teamHealth({ status: "FORMING", activeSince: daysAgo(30), memberCount: 3, checkIns: [], now }).level, "none");
});

test("health: active team with recent green check-ins from most members is green", () => {
  const h = teamHealth({ status: "ACTIVE", activeSince: daysAgo(20), memberCount: 3, checkIns: [ci(2, "green", "a"), ci(3, "green", "b")], now });
  assert.equal(h.level, "green");
  assert.deepEqual(h.reasons, []);
});

test("health: a red check-in this week turns the team red", () => {
  const h = teamHealth({ status: "ACTIVE", activeSince: daysAgo(20), memberCount: 2, checkIns: [ci(1, "red", "a"), ci(2, "green", "b")], now });
  assert.equal(h.level, "red");
});

test("health: silence for over two weeks is red, 9 days is yellow", () => {
  assert.equal(teamHealth({ status: "ACTIVE", activeSince: daysAgo(40), memberCount: 1, checkIns: [ci(15)], now }).level, "red");
  assert.equal(teamHealth({ status: "ACTIVE", activeSince: daysAgo(40), memberCount: 1, checkIns: [ci(9)], now }).level, "yellow");
  assert.equal(teamHealth({ status: "ACTIVE", activeSince: daysAgo(12), memberCount: 1, checkIns: [], now }).level, "red");
  assert.equal(teamHealth({ status: "ACTIVE", activeSince: daysAgo(3), memberCount: 3, checkIns: [], now }).level, "green");
});

test("health: low participation and repeated blockers are yellow", () => {
  const low = teamHealth({ status: "ACTIVE", activeSince: daysAgo(20), memberCount: 5, checkIns: [ci(1, "green", "a"), ci(3, "green", "b")], now });
  assert.equal(low.level, "yellow");
  assert.match(low.reasons.join(), /2 of 5/);
  const blocked = teamHealth({ status: "ACTIVE", activeSince: daysAgo(20), memberCount: 2, checkIns: [ci(2, "green", "a", "API down"), ci(9, "green", "b", "API down")], now });
  assert.equal(blocked.level, "yellow");
});

const team = {
  requiredSkills: ["React", "Node.js", "UI Design"],
  preferredTimezone: "UTC+3",
  maxMembers: 4,
  members: [{ user: { skills: ["react", "TypeScript"] } }],
  project: { skillsToLearn: ["Payments"], techStack: ["Next.js"] },
};

test("matching: skill gaps ignore case", () => {
  assert.deepEqual(skillGaps(team), ["Node.js", "UI Design"]);
});

test("matching: a designer in the same timezone beats a second React dev", () => {
  const designer = matchTeam({ skills: ["UI Design", "Figma"], interests: ["payments"], timezone: "EAT", hoursPerWeek: 10 }, team);
  const reactDev = matchTeam({ skills: ["React"], interests: [], timezone: "UTC-5", hoursPerWeek: 10 }, team);
  assert.ok(designer.score > reactDev.score, `${designer.score} > ${reactDev.score}`);
  assert.deepEqual(designer.fills, ["UI Design"]);
  assert.deepEqual(reactDev.fills, []);
  assert.ok(designer.score <= 100);
});

test("matching: timezone parsing", () => {
  assert.equal(tzOffset("UTC+3"), 3);
  assert.equal(tzOffset("GMT-5:30"), -5.5);
  assert.equal(tzOffset("EAT"), 3);
  assert.equal(tzOffset("Africa/Nairobi"), 3);
  assert.equal(tzOffset(null), null);
  assert.equal(tzOffset("somewhere"), null);
});

test("whatsapp: phone numbers normalise to E.164", () => {
  assert.equal(normalisePhone("0712 345 678"), "+254712345678");
  assert.equal(normalisePhone("0112345678"), "+254112345678");
  assert.equal(normalisePhone("254712345678"), "+254712345678");
  assert.equal(normalisePhone("+1 (415) 555-0100"), "+14155550100");
  assert.equal(normalisePhone("12345"), null);
});

test("whatsapp: parses a check-in message, including Swahili labels", () => {
  const p = parseCheckInMessage("Done: finished the login page\nand the signup form\nNext: payments\nBlockers: none\nHealth: 🟡");
  assert.deepEqual(p, { accomplishments: "finished the login page\nand the signup form", nextWeekGoals: "payments", blockers: null, healthStatus: "yellow" });
  const sw = parseCheckInMessage("Nimefanya: ukurasa wa kuingia\nIjayo: malipo ya M-Pesa\nVikwazo: API ya Daraja\nHali: red");
  assert.equal(sw?.healthStatus, "red");
  assert.equal(sw?.blockers, "API ya Daraja");
  assert.equal(parseCheckInMessage("hello"), null);
  assert.equal(parseCheckInMessage("Done: ok"), null);
});

test("health: one member's repeated red check-ins count as one member", () => {
  const h = teamHealth({ status: "ACTIVE", activeSince: daysAgo(3), memberCount: 3, checkIns: [ci(1, "red", "a"), ci(2, "red", "a")], now });
  assert.equal(h.level, "red");
  assert.deepEqual(h.reasons, ["A member says the team needs help"]);
});

test("health: a member who recovers is no longer counted as red", () => {
  const h = teamHealth({ status: "ACTIVE", activeSince: daysAgo(3), memberCount: 2, checkIns: [ci(1, "green", "a"), ci(2, "red", "a")], now });
  assert.equal(h.level, "green");
});
