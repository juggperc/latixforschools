import { NextResponse } from "next/server";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdminClient, SUPABASE_DOCUMENT_BUCKET } from "@/lib/supabase";

export const runtime = "nodejs";

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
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
    await prisma.$transaction(async (tx) => {
      await tx.documentChunk.deleteMany({ where: { documentId: document.id } });
      await tx.document.delete({ where: { id: document.id } });
    });

    if (document.sourceType === "upload" && document.filePath) {
      const supabase = getSupabaseAdminClient();
      await supabase.storage.from(SUPABASE_DOCUMENT_BUCKET).remove([document.filePath]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
