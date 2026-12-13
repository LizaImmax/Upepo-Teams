import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { peekToken } from "@/lib/tokens";

export const metadata = { title: "Choose a new password · Upepo Teams" };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  const valid = await peekToken("reset", token);
  return (
    <AuthCard title="Choose a new password">
      {valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <>
          <p className="text-slate-600 mb-6">This reset link is invalid or has expired.</p>
          <Link href="/auth/forgot-password" className="inline-block w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">Get a new link</Link>
        </>
      )}
    </AuthCard>
  );
}
