import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { emailEnabled } from "@/lib/email";

export const metadata = { title: "Reset your password · Upepo Teams" };
export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?">
      {emailEnabled() ? (
        <>
          <p className="text-slate-600 mb-6">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
          <ForgotPasswordForm />
        </>
      ) : (
        <>
          <p className="text-slate-600 mb-6">Email us from the address you signed up with and we&apos;ll help you get back in.</p>
          <a href="mailto:upepoecosystem@gmail.com?subject=Password%20reset%20request" className="inline-block w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-800">
            Email support
          </a>
        </>
      )}
      <Link href="/auth/signin" className="block mt-4 text-sm text-trustworthyBlue hover:underline">Back to sign in</Link>
    </AuthCard>
  );
}
