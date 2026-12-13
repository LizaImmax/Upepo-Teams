import Link from "next/link";
import { MailCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AuthCard } from "@/components/auth/AuthCard";
import { consumeToken } from "@/lib/tokens";

export const metadata = { title: "Confirm your email · Upepo Teams" };
export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({ searchParams }: { searchParams: { token?: string } }) {
  const email = await consumeToken("verify", searchParams.token ?? "");
  if (email) await prisma.user.updateMany({ where: { email }, data: { emailVerified: new Date() } });
  return (
    <AuthCard title={email ? "Email confirmed" : "Link not valid"} icon={MailCheck}>
      <p className="text-slate-600 mb-6">
        {email ? "Thanks! Your email address is confirmed." : "This link is invalid or has expired. You can send a new one from your dashboard."}
      </p>
      <Link href="/dashboard" className="inline-block w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600">Go to your dashboard</Link>
    </AuthCard>
  );
}
