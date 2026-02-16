import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const schema = z.object({
  sessionId: z.string().min(8).max(200),
  parentName: z.string().min(2).max(120).optional(),
  parentEmail: z.string().email().optional(),
  parentPhone: z.string().max(50).optional(),
  message: z.string().min(2).max(1200),
});

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lead details" }, { status: 400 });
  }

  const school = await prisma.school.findUnique({ where: { slug: params.slug } });
  if (!school) {
    return NextResponse.json({ error: "School not found" }, { status: 404 });
  }

  const conversation = await prisma.conversation.findUnique({
    where: {
      schoolId_externalSessionId: {
        schoolId: school.id,
        externalSessionId: parsed.data.sessionId,
      },
    },
  });

  const lead = await prisma.lead.create({
    data: {
      schoolId: school.id,
      conversationId: conversation?.id || null,
      parentName: parsed.data.parentName,
      parentEmail: parsed.data.parentEmail,
      parentPhone: parsed.data.parentPhone,
      message: parsed.data.message,
    },
  });

  return NextResponse.json({ success: true, leadId: lead.id });
}
