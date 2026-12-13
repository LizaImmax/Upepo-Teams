import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";

/** For server components: the signed-in user or null. */
export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  return session?.user?.id ? session.user : null;
}

/** For server components behind auth: redirects to sign-in if needed. */
export async function requirePageUser(callbackUrl: string) {
  const user = await getSessionUser();
  if (!user) redirect(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}
