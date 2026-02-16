import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";

import { ParentChat } from "@/components/parent/parent-chat";
import { prisma } from "@/lib/prisma";

export default async function ParentPortalPage({ params }: { params: { slug: string } }) {
  const school = await prisma.school.findUnique({
    where: { slug: params.slug },
    include: { settings: true },
  });

  if (!school) {
    notFound();
  }

  const settingsConfig = school.settings?.safetyConfig as Prisma.JsonObject | null;
  const toneHint = school.settings?.personalityTone || "Friendly, calm, and clear";

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            {school.logoUrl ? (
              <img src={school.logoUrl} alt={`${school.name} logo`} className="h-10 w-10 rounded-md border border-slate-200 object-cover" />
            ) : (
              <img src="/latix-logo.svg" alt="Latix" className="h-10 w-10 rounded-md border border-slate-200" />
            )}
            <div>
              <h1 className="text-xl font-semibold">{school.name} Parent Assistant</h1>
              <p className="text-sm text-slate-500">Ask school policy, schedule, and event questions.</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">Style tone: {toneHint}</p>
          {typeof settingsConfig?.["escalationTemplate"] === "string" ? (
            <p className="mt-2 text-xs text-slate-500">Sensitive topics are automatically escalated to school staff.</p>
          ) : null}
        </header>

        <ParentChat
          schoolSlug={school.slug}
          primaryColor={school.primaryColor || "#0f172a"}
          secondaryColor={school.secondaryColor || "#0284c7"}
        />
      </div>
    </main>
  );
}
