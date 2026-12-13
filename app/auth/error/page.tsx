import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export const metadata = { title: "Sign-in problem · Upepo Teams" };

const messages: Record<string, string> = {
  Configuration:
    "Sign-in is temporarily unavailable because of a server configuration problem. Please try again later.",
  AccessDenied: "You don't have permission to sign in with that account.",
  Verification: "This sign-in link is no longer valid. It may have expired or already been used.",
  OAuthAccountNotLinked:
    "This email is already registered with a different sign-in method. Sign in the way you did originally.",
  CredentialsSignin: "Invalid email or password.",
};

export default function AuthErrorPage({ searchParams }: { searchParams: { error?: string } }) {
  const code = searchParams.error ?? "Default";
  const message = messages[code] ?? "Something went wrong while signing you in. Please try again.";

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-orange-100 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-energeticOrange" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Couldn&apos;t sign you in</h1>
        <p className="text-slate-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <Link href="/auth/signin" className="px-5 py-2.5 bg-energeticOrange text-white rounded-lg font-semibold hover:bg-orange-600 transition">
            Try again
          </Link>
          <Link href="/" className="px-5 py-2.5 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
