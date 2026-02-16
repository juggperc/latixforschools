import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { crawlWebsite } from "@/lib/crawl";
import { ingestDocumentContent } from "@/lib/ingest";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const schema = z.object({
  websiteUrl: z.string().url(),
  maxPages: z.number().int().min(1).max(50).optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid crawl request" }, { status: 400 });
  }

  try {
    const websiteUrl = parsed.data.websiteUrl;
    const school = await prisma.school.findUnique({
      where: { id: auth.schoolId },
      select: { websiteUrl: true },
    });

    const websiteDomain = new URL(websiteUrl).hostname;
    if (school?.websiteUrl) {
      const schoolDomain = new URL(school.websiteUrl).hostname;
      if (schoolDomain !== websiteDomain) {
        return NextResponse.json({ error: "Crawl URL must match school website domain" }, { status: 400 });
      }
    }

    if (!school?.websiteUrl) {
      await prisma.school.update({
        where: { id: auth.schoolId },
        data: { websiteUrl },
      });
    }

    const pages = await crawlWebsite(websiteUrl, parsed.data.maxPages || 35);

    const result = await prisma.$transaction(async (tx) => {
      const created: string[] = [];

      for (const page of pages) {
        const doc = await tx.document.create({
          data: {
            schoolId: auth.schoolId,
            title: page.title,
            filePath: page.url,
            sourceType: "website_crawl",
            url: page.url,
          },
        });
        created.push(doc.id);
      }

      return created;
    });

    for (let idx = 0; idx < pages.length; idx += 1) {
      const page = pages[idx];
      const documentId = result[idx];
      await ingestDocumentContent({
        schoolId: auth.schoolId,
        documentId,
        text: page.text,
      });
    }

    return NextResponse.json({ success: true, pagesIndexed: pages.length });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Crawl failed" }, { status: 500 });
  }
}
