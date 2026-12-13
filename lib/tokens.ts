import { createHash, randomBytes } from "crypto";
import { prisma } from "./prisma";

/**
 * One-time tokens for password resets and email verification, stored hashed in
 * the VerificationToken table so a database leak doesn't expose working links.
 */
export type TokenPurpose = "reset" | "verify";
const TTL: Record<TokenPurpose, number> = { reset: 60 * 60_000, verify: 48 * 60 * 60_000 };

const hash = (raw: string) => createHash("sha256").update(raw).digest("hex");

export async function createToken(purpose: TokenPurpose, email: string): Promise<string> {
  const identifier = `${purpose}:${email.toLowerCase()}`;
  // Only the newest link works.
  await prisma.verificationToken.deleteMany({ where: { identifier } });
  const raw = randomBytes(32).toString("base64url");
  await prisma.verificationToken.create({ data: { identifier, token: hash(raw), expires: new Date(Date.now() + TTL[purpose]) } });
  return raw;
}

/** Returns the email the token was issued for and deletes it, or null if invalid or expired. */
export async function consumeToken(purpose: TokenPurpose, raw: string): Promise<string | null> {
  if (!raw || raw.length > 200) return null;
  const row = await prisma.verificationToken.findUnique({ where: { token: hash(raw) } });
  if (!row || !row.identifier.startsWith(`${purpose}:`)) return null;
  await prisma.verificationToken.delete({ where: { token: row.token } }).catch(() => {});
  if (row.expires < new Date()) return null;
  return row.identifier.slice(purpose.length + 1);
}

/** Checks a token without using it up (to show the reset form). */
export async function peekToken(purpose: TokenPurpose, raw: string): Promise<boolean> {
  if (!raw || raw.length > 200) return false;
  const row = await prisma.verificationToken.findUnique({ where: { token: hash(raw) } });
  return !!row && row.identifier.startsWith(`${purpose}:`) && row.expires > new Date();
}
