import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";

import { createChatCompletion } from "@/lib/openrouter";
import { prisma } from "@/lib/prisma";
import { buildContextBlocks, fetchRelevantChunks } from "@/lib/rag";
import {
  buildEscalationMessage,
  buildSystemPrompt,
  outputViolatesSafety,
  requiresEscalationFromUserMessage,
} from "@/lib/safety";

export const runtime = "nodejs";

const schema = z.object({
  message: z.string().min(1).max(1500),
  sessionId: z.string().min(8).max(200),
});

function getEscalationTemplate(settings: { safetyConfig: Prisma.JsonValue | null }) {
  const config = settings.safetyConfig as Prisma.JsonObject | null;
  if (!config) return null;

  const template = config["escalationTemplate"];
  return typeof template === "string" ? template : null;
}

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const school = await prisma.school.findUnique({
    where: { slug: params.slug },
    include: { settings: true },
  });

  if (!school || !school.settings) {
    return NextResponse.json({ error: "School not found" }, { status: 404 });
  }

  const escalationTemplate = getEscalationTemplate({ safetyConfig: school.settings.safetyConfig });
  const escalationMessage = buildEscalationMessage({
    escalationEmail: school.settings.escalationEmail,
    escalationPhone: school.settings.escalationPhone,
    escalationTemplate,
  });

  const conversation = await prisma.conversation.upsert({
    where: {
      schoolId_externalSessionId: {
        schoolId: school.id,
        externalSessionId: parsed.data.sessionId,
      },
    },
    create: {
      schoolId: school.id,
      externalSessionId: parsed.data.sessionId,
    },
    update: {
      lastMessageAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: "user",
      content: parsed.data.message,
    },
  });

  if (requiresEscalationFromUserMessage(parsed.data.message)) {
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: escalationMessage,
      },
    });

    return NextResponse.json({
      reply: escalationMessage,
      escalated: true,
    });
  }

  const relevantChunks = await fetchRelevantChunks(school.id, parsed.data.message, 6);
  const contextBlocks = buildContextBlocks(relevantChunks, school.settings.maxContextTokens * 4);

  if (contextBlocks.length === 0) {
    const fallback = "I’m not sure, please contact the school.";
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: fallback,
      },
    });

    return NextResponse.json({
      reply: fallback,
      escalated: false,
    });
  }

  const systemPrompt = buildSystemPrompt({
    schoolName: school.name,
    personalityTone: school.settings.personalityTone,
    escalationEmail: school.settings.escalationEmail,
    escalationPhone: school.settings.escalationPhone,
    escalationTemplate,
    contextBlocks,
  });

  let assistantReply = "I’m not sure, please contact the school.";

  try {
    const generated = await createChatCompletion([
      { role: "system", content: systemPrompt },
      { role: "user", content: parsed.data.message },
    ]);

    assistantReply = generated || assistantReply;
  } catch {
    assistantReply = "I’m not sure, please contact the school.";
  }

  if (outputViolatesSafety(assistantReply)) {
    assistantReply = escalationMessage;
  }

  await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "assistant",
        content: assistantReply,
      },
    }),
    prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    }),
  ]);

  return NextResponse.json({
    reply: assistantReply,
    escalated: assistantReply === escalationMessage,
  });
}
