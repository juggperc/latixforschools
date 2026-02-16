import { prisma } from "@/lib/prisma";

function tokenize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function scoreChunk(queryTokens: string[], content: string) {
  const haystack = content.toLowerCase();
  let score = 0;

  for (const token of queryTokens) {
    if (haystack.includes(token)) score += 1;
  }

  return score;
}

export async function fetchRelevantChunks(schoolId: string, query: string, limit = 6) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const chunks = await prisma.documentChunk.findMany({
    where: { schoolId },
    take: 300,
    orderBy: { createdAt: "desc" },
    include: {
      document: {
        select: {
          title: true,
          url: true,
          sourceType: true,
        },
      },
    },
  });

  return chunks
    .map((chunk) => ({
      chunk,
      score: scoreChunk(queryTokens, chunk.content),
    }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => row.chunk);
}

export function buildContextBlocks(
  chunks: Array<{
    content: string;
    document: { title: string; url: string | null; sourceType: string };
  }>,
  maxChars = 8500,
) {
  const blocks: string[] = [];
  let used = 0;

  for (const chunk of chunks) {
    const source = chunk.document.url
      ? `${chunk.document.title} (${chunk.document.url})`
      : `${chunk.document.title} (${chunk.document.sourceType})`;

    const block = `Source: ${source}\n${chunk.content}`;
    if (used + block.length > maxChars) break;

    blocks.push(block);
    used += block.length;
  }

  return blocks;
}
