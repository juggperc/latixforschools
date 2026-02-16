import { NextResponse } from "next/server";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { ingestDocumentContent } from "@/lib/ingest";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdminClient, SUPABASE_DOCUMENT_BUCKET } from "@/lib/supabase";
import { extractTextFromBuffer } from "@/lib/text-processing";

export const runtime = "nodejs";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];

function getExtension(name: string) {
  const lower = name.toLowerCase();
  const idx = lower.lastIndexOf(".");
  return idx >= 0 ? lower.slice(idx) : "";
}

export async function POST(request: Request) {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const title = (formData.get("title")?.toString() || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const ext = getExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json({ error: "Only PDF, DOCX, and TXT are supported" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const storagePath = `${auth.schoolId}/${crypto.randomUUID()}-${file.name.replace(/\s+/g, "-")}`;
    const supabase = getSupabaseAdminClient();
    const uploadResult = await supabase.storage
      .from(SUPABASE_DOCUMENT_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadResult.error) {
      return NextResponse.json({ error: uploadResult.error.message }, { status: 500 });
    }

    const document = await prisma.document.create({
      data: {
        schoolId: auth.schoolId,
        title: title || file.name,
        filePath: storagePath,
        sourceType: "upload",
      },
    });

    const text = await extractTextFromBuffer({
      buffer,
      fileName: file.name,
      mimeType: file.type,
    });

    await ingestDocumentContent({
      schoolId: auth.schoolId,
      documentId: document.id,
      text,
    });

    return NextResponse.json({ success: true, document });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
