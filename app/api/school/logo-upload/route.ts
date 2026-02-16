import { NextResponse } from "next/server";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdminClient, SUPABASE_DOCUMENT_BUCKET } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Logo must be an image" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const path = `${auth.schoolId}/branding/${crypto.randomUUID()}-${file.name.replace(/\s+/g, "-")}`;

    const supabase = getSupabaseAdminClient();
    const upload = await supabase.storage.from(SUPABASE_DOCUMENT_BUCKET).upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });

    if (upload.error) {
      return NextResponse.json({ error: upload.error.message }, { status: 500 });
    }

    const publicUrl = supabase.storage.from(SUPABASE_DOCUMENT_BUCKET).getPublicUrl(path).data.publicUrl;

    await prisma.school.update({
      where: { id: auth.schoolId },
      data: { logoUrl: publicUrl },
    });

    return NextResponse.json({ success: true, logoUrl: publicUrl });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Logo upload failed" }, { status: 500 });
  }
}
