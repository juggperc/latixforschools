import { prisma } from "@/lib/prisma";
import { createEmbeddings } from "@/lib/openrouter";
import { chunkText } from "@/lib/text-processing";

export async function ingestDocumentContent({
  schoolId,
  documentId,
  text,
}: {
  schoolId: string;
  documentId: string;
  text: string;
}) {
  const chunks = chunkText(text, 900, 120);

  if (chunks.length === 0) {
    await prisma.documentChunk.deleteMany({ where: { documentId } });
    return { chunkCount: 0 };
  }

  const embeddings = await createEmbeddings(chunks);

  await prisma.documentChunk.deleteMany({ where: { documentId } });
  await prisma.documentChunk.createMany({
    data: chunks.map((content, idx) => ({
      schoolId,
      documentId,
      content,
      ...(embeddings[idx]?.length ? { embeddingValues: embeddings[idx] } : {}),
    })),
  });

  return { chunkCount: chunks.length };
}
