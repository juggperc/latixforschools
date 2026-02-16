import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-10">
      <div className="grid w-full gap-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 lg:grid-cols-2">
        <div className="space-y-4">
          <img src="/latix-logo.svg" alt="Latix" className="h-10 w-10 rounded-md" />
          <h1 className="text-3xl font-semibold">Start your school trial</h1>
          <p className="max-w-md text-slate-600">
            Create your school workspace in under 2 minutes and launch a parent-facing AI assistant on your own portal URL.
          </p>
        </div>
        <div>
          <RegisterForm />
          <p className="mt-4 text-sm text-slate-600">
            Already have an account?{" "}
            <Link className="font-medium text-slate-900 underline" href="/auth/login">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
