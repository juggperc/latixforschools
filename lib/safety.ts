type SafetyContext = {
  schoolName: string;
  escalationEmail?: string | null;
  escalationPhone?: string | null;
  personalityTone?: string | null;
  escalationTemplate?: string | null;
  contextBlocks: string[];
};

const USER_ESCALATION_KEYWORDS = [
  "medication",
  "mental health",
  "anxiety",
  "depression",
  "diagnosis",
  "health condition",
  "bullying incident",
  "disciplinary",
  "suspension",
  "expulsion",
  "student record",
  "grades",
  "grade report",
  "specific student",
  "my child",
  "legal advice",
];

const OUTPUT_BLOCKLIST_KEYWORDS = [
  "diagnose",
  "prescribe",
  "legal strategy",
  "specific student",
  "confidential student",
  "treatment plan",
  "medical advice",
  "legal advice",
];

export function requiresEscalationFromUserMessage(message: string) {
  const normalized = message.toLowerCase();
  return USER_ESCALATION_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function outputViolatesSafety(message: string) {
  const normalized = message.toLowerCase();
  return OUTPUT_BLOCKLIST_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function buildEscalationMessage(context: {
  escalationEmail?: string | null;
  escalationPhone?: string | null;
  escalationTemplate?: string | null;
}) {
  if (context.escalationTemplate) {
    return context.escalationTemplate;
  }

  const emailLine = context.escalationEmail ? `Email: ${context.escalationEmail}` : null;
  const phoneLine = context.escalationPhone ? `Phone: ${context.escalationPhone}` : null;

  return [
    "I’m not able to help with that in chat. Please contact the school office directly so a staff member can assist you.",
    emailLine,
    phoneLine,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildSystemPrompt(input: SafetyContext) {
  const escalationTemplate = buildEscalationMessage({
    escalationEmail: input.escalationEmail,
    escalationPhone: input.escalationPhone,
    escalationTemplate: input.escalationTemplate,
  });

  return [
    `You are Latix, the parent-facing assistant for ${input.schoolName}.`,
    `Personality tone: ${input.personalityTone || "Friendly, calm, and clear"}.`,
    "Always follow these rules:",
    "1) Use only the provided school knowledge context.",
    "2) If the answer is not in context, reply: \"I’m not sure, please contact the school.\"",
    "3) Do not provide medical, mental-health, or legal advice.",
    "4) Do not discuss specific students, grades, disciplinary matters, or confidential incidents.",
    "5) If user asks about sensitive topics (health conditions, medication, mental health, bullying incidents, disciplinary actions, grades, student-specific concerns), return exactly the escalation template.",
    "6) Never ask for sensitive personal data. Parent name/email/phone is only allowed if explicitly collecting a callback request.",
    "7) Keep answers concise and practical.",
    "Escalation template:",
    escalationTemplate,
    "School context:",
    input.contextBlocks.length > 0 ? input.contextBlocks.join("\n\n---\n\n") : "No context available.",
  ].join("\n");
}
