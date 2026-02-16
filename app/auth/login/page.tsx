import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-10">
      <div className="grid w-full gap-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 lg:grid-cols-2">
        <div className="space-y-4">
          <img src="/latix-logo.svg" alt="Latix" className="h-10 w-10 rounded-md" />
          <h1 className="text-3xl font-semibold">School Login</h1>
          <p className="max-w-md text-slate-600">
            Access your Latix dashboard to manage knowledge, parent chat configuration, and conversation audits.
          </p>
        </div>
        <div>
          <LoginForm />
          <p className="mt-4 text-sm text-slate-600">
            New school?{" "}
            <Link className="font-medium text-slate-900 underline" href="/auth/register">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
