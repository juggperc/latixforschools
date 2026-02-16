import Link from "next/link";

import { LogoutButton } from "@/components/school/logout-button";
import { SchoolNav } from "@/components/school/school-nav";
import { requireSchoolSession } from "@/lib/session";

export default async function SchoolLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSchoolSession();

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
              ← Back to site
            </Link>
            <p className="mt-1 text-lg font-semibold">School Dashboard</p>
            <p className="text-sm text-slate-500">Signed in as {session.user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <SchoolNav />
            <LogoutButton />
          </div>
        </div>
      </header>
      <section className="mx-auto w-full max-w-6xl px-6 py-8">{children}</section>
    </main>
  );
}
