type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const OPENROUTER_URL = "https://openrouter.ai/api/v1";

function getHeaders() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${key}`,
    "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "https://latix.school",
    "X-Title": "Latix for Schools",
  };
}

export async function createEmbeddings(input: string[]) {
  if (!input.length) return [] as number[][];

  try {
    const response = await fetch(`${OPENROUTER_URL}/embeddings`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        model: process.env.OPENROUTER_EMBED_MODEL || "openai/text-embedding-3-small",
        input,
      }),
    });

    if (!response.ok) {
      return [] as number[][];
    }

    const payload = (await response.json()) as { data?: Array<{ embedding?: number[] }> };
    return payload.data?.map((row) => row.embedding || []) || [];
  } catch {
    return [] as number[][];
  }
}

export async function createChatCompletion(messages: OpenRouterMessage[]) {
  const response = await fetch(`${OPENROUTER_URL}/chat/completions`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      model: process.env.OPENROUTER_CHAT_MODEL || "openai/gpt-4o-mini",
      messages,
      temperature: 0.2,
      max_tokens: 700,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate OpenRouter completion");
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return payload.choices?.[0]?.message?.content?.trim() || "";
}
