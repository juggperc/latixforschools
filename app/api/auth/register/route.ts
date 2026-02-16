import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { createUniqueSchoolSlug } from "@/lib/slugs";

export const runtime = "nodejs";

const registerSchema = z.object({
  schoolName: z.string().min(2).max(120),
  adminEmail: z.string().email(),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const schoolName = parsed.data.schoolName.trim();
  const adminEmail = parsed.data.adminEmail.trim().toLowerCase();

  try {
    const exists = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (exists) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const slug = await createUniqueSchoolSlug(schoolName);
    const passwordHash = await hashPassword(parsed.data.password);

    const school = await prisma.$transaction(async (tx) => {
      const createdSchool = await tx.school.create({
        data: {
          name: schoolName,
          slug,
          adminEmail,
          primaryColor: "#0f172a",
          secondaryColor: "#38bdf8",
        },
      });

      await tx.user.create({
        data: {
          schoolId: createdSchool.id,
          email: adminEmail,
          passwordHash,
          role: "admin",
        },
      });

      await tx.schoolSetting.create({
        data: {
          schoolId: createdSchool.id,
          escalationEmail: adminEmail,
          allowAfterHoursResponses: true,
          personalityTone: "Friendly, calm, and clear",
          maxContextTokens: 3000,
          safetyConfig: {
            escalationTemplate:
              "I’m not able to help with that in chat. Please contact the school office directly and a staff member will assist you.",
          } as Prisma.JsonObject,
        },
      });

      await tx.subscription.create({
        data: {
          schoolId: createdSchool.id,
          plan: "trial",
          status: "trialing",
          mrrCents: 0,
        },
      });

      return createdSchool;
    });

    return NextResponse.json({
      success: true,
      school: {
        id: school.id,
        name: school.name,
        slug: school.slug,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to create account" }, { status: 500 });
  }
}
