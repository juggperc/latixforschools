import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiSchoolUser } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const updateSchema = z.object({
  websiteUrl: z.string().url().optional().or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
  primaryColor: z.string().min(4).max(20).optional(),
  secondaryColor: z.string().min(4).max(20).optional(),
  escalationEmail: z.string().email().optional().or(z.literal("")),
  escalationPhone: z.string().max(50).optional(),
  personalityTone: z.string().max(400).optional(),
  escalationTemplate: z.string().max(800).optional(),
  allowAfterHoursResponses: z.boolean().optional(),
  maxContextTokens: z.number().int().min(500).max(10000).optional(),
});

export async function GET() {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await prisma.school.findUnique({
    where: { id: auth.schoolId },
    include: { settings: true },
  });

  return NextResponse.json({ school: data });
}

export async function PATCH(request: Request) {
  const auth = await requireApiSchoolUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  }

  const data = parsed.data;

  try {
    const school = await prisma.school.update({
      where: { id: auth.schoolId },
      data: {
        websiteUrl: data.websiteUrl || undefined,
        logoUrl: data.logoUrl || undefined,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
      },
    });

    const safetyConfig: Prisma.JsonObject =
      typeof data.escalationTemplate === "string" && data.escalationTemplate.length > 0
        ? { escalationTemplate: data.escalationTemplate }
        : {};

    const settings = await prisma.schoolSetting.upsert({
      where: { schoolId: auth.schoolId },
      create: {
        schoolId: auth.schoolId,
        escalationEmail: data.escalationEmail || null,
        escalationPhone: data.escalationPhone,
        personalityTone: data.personalityTone || "Friendly, calm, and clear",
        allowAfterHoursResponses: data.allowAfterHoursResponses ?? true,
        maxContextTokens: data.maxContextTokens || 3000,
        safetyConfig,
      },
      update: {
        escalationEmail: data.escalationEmail,
        escalationPhone: data.escalationPhone,
        personalityTone: data.personalityTone,
        allowAfterHoursResponses: data.allowAfterHoursResponses,
        maxContextTokens: data.maxContextTokens,
        safetyConfig,
      },
    });

    return NextResponse.json({ success: true, school, settings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save settings" }, { status: 500 });
  }
}
