import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "./signin-form";
import { enabledOAuthProviders } from "@/lib/auth";

export const metadata = { title: "Sign in · Upepo Teams" };

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-center text-slate-600">Loading...</div>}>
          <SignInForm providers={enabledOAuthProviders} />
        </Suspense>
      </div>
    </div>
  );
}
