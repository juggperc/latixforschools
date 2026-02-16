import { Prisma } from "@prisma/client";

import { PortalSettingsForm } from "@/components/school/portal-settings-form";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession } from "@/lib/session";

export default async function SchoolPortalPage() {
  const session = await requireSchoolSession();

  const school = await prisma.school.findUnique({
    where: { id: session.user.schoolId! },
    include: { settings: true },
  });

  if (!school || !school.settings) {
    return <p>Unable to load portal settings.</p>;
  }

  const safetyConfig = school.settings.safetyConfig as Prisma.JsonObject | null;

  return (
    <PortalSettingsForm
      school={{
        slug: school.slug,
        logoUrl: school.logoUrl,
        primaryColor: school.primaryColor,
        secondaryColor: school.secondaryColor,
        websiteUrl: school.websiteUrl,
      }}
      settings={{
        escalationEmail: school.settings.escalationEmail,
        escalationPhone: school.settings.escalationPhone,
        personalityTone: school.settings.personalityTone,
        maxContextTokens: school.settings.maxContextTokens,
        safetyConfig: {
          escalationTemplate:
            typeof safetyConfig?.["escalationTemplate"] === "string"
              ? (safetyConfig["escalationTemplate"] as string)
              : undefined,
        },
      }}
    />
  );
}
