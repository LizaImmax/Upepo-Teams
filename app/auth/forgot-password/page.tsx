import Link from "next/link";
import { KeyRound } from "lucide-react";

export const metadata = { title: "Reset your password · Upepo Teams" };

// Self-serve reset needs an email provider (EMAIL_SERVER). Until one is configured, route people to support.
export default function ForgotPasswordPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
          <KeyRound className="w-7 h-7 text-trustworthyBlue" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Forgot your password?</h1>
        <p className="text-slate-600 mb-6">
          Email us from the address you signed up with and we&apos;ll help you get back in.
        </p>
        <a
          href="mailto:upepoecosystem@gmail.com?subject=Password%20reset%20request"
          className="inline-block w-full px-5 py-3 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600"
        >
          Email support
        </a>
        <Link href="/auth/signin" className="block mt-4 text-sm text-trustworthyBlue hover:underline">Back to sign in</Link>
      </div>
    </div>
  );
}
