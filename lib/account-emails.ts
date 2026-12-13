import { appUrl, emailEnabled, sendEmail } from "./email";
import { createToken } from "./tokens";

export async function sendPasswordReset(email: string, name: string | null) {
  if (!emailEnabled()) return false;
  const token = await createToken("reset", email);
  return sendEmail({
    to: email,
    subject: "Reset your Upepo Teams password",
    heading: `Hi ${name?.split(" ")[0] ?? "there"}, reset your password`,
    body: "Someone (hopefully you) asked to reset the password for this account. The link works once and expires in 1 hour.\n\nIf you didn't ask, ignore this email. Your password won't change.",
    button: { label: "Choose a new password", url: `${appUrl()}/auth/reset-password?token=${token}` },
  });
}

export async function sendEmailVerification(email: string, name: string | null) {
  if (!emailEnabled()) return false;
  const token = await createToken("verify", email);
  return sendEmail({
    to: email,
    subject: "Confirm your email for Upepo Teams",
    heading: `Welcome to Upepo Teams, ${name?.split(" ")[0] ?? "friend"}`,
    body: "Please confirm this is your email address, so we can send you session reminders and help you get back in if you forget your password.\n\nThe link expires in 48 hours.",
    button: { label: "Confirm my email", url: `${appUrl()}/auth/verify-email?token=${token}` },
  });
}
