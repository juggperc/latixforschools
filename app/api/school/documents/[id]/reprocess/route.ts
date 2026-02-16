import { NextResponse } from "next/server";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { crawlWebsite } from "@/lib/crawl";
import { ingestDocumentContent } from "@/lib/ingest";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdminClient, SUPABASE_DOCUMENT_BUCKET } from "@/lib/supabase";
import { extractTextFromBuffer } from "@/lib/text-processing";

export const runtime = "nodejs";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const document = await prisma.document.findFirst({
    where: {
      id: params.id,
      schoolId: auth.schoolId,
    },
  });

  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  try {
    if (document.sourceType === "upload") {
      const supabase = getSupabaseAdminClient();
      const downloaded = await supabase.storage.from(SUPABASE_DOCUMENT_BUCKET).download(document.filePath);
      if (downloaded.error || !downloaded.data) {
        return NextResponse.json({ error: "Unable to download file" }, { status: 500 });
      }

      const fileBuffer = Buffer.from(await downloaded.data.arrayBuffer());
      const text = await extractTextFromBuffer({
        buffer: fileBuffer,
        fileName: document.title,
      });

      await ingestDocumentContent({ schoolId: auth.schoolId, documentId: document.id, text });
      return NextResponse.json({ success: true });
    }

    if (!document.url) {
      return NextResponse.json({ error: "Missing crawl URL" }, { status: 400 });
    }

    const pages = await crawlWebsite(document.url, 1);
    const text = pages[0]?.text || "";

    await ingestDocumentContent({ schoolId: auth.schoolId, documentId: document.id, text });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Reprocess failed" }, { status: 500 });
  }
}
