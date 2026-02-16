import { KnowledgeTab } from "@/components/school/knowledge-tab";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession } from "@/lib/session";

export default async function SchoolKnowledgePage() {
  const session = await requireSchoolSession();

  const [school, documents] = await Promise.all([
    prisma.school.findUnique({
      where: { id: session.user.schoolId! },
      select: { websiteUrl: true },
    }),
    prisma.document.findMany({
      where: { schoolId: session.user.schoolId! },
      select: {
        id: true,
        title: true,
        url: true,
        sourceType: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <KnowledgeTab
      initialWebsiteUrl={school?.websiteUrl}
      documents={documents.map((doc) => ({
        ...doc,
        createdAt: doc.createdAt.toISOString(),
      }))}
    />
  );
}
