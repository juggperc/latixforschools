import mammoth from "mammoth";
// Import the parser implementation directly to avoid package-level debug side effects.
import pdfParse from "pdf-parse/lib/pdf-parse.js";

type ExtractInput = {
  buffer: Buffer;
  fileName?: string;
  mimeType?: string;
};

export async function extractTextFromBuffer({ buffer, fileName, mimeType }: ExtractInput) {
  const name = (fileName || "").toLowerCase();
  const type = (mimeType || "").toLowerCase();

  if (name.endsWith(".pdf") || type.includes("pdf")) {
    const result = await pdfParse(buffer);
    return cleanText(result.text);
  }

  if (
    name.endsWith(".docx") ||
    type.includes("wordprocessingml") ||
    type.includes("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return cleanText(result.value);
  }

  return cleanText(buffer.toString("utf-8"));
}

export function cleanText(input: string) {
  return input
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[\t\f\v]+/g, " ")
    .replace(/[ ]{2,}/g, " ")
    .trim();
}

export function chunkText(text: string, chunkSize = 900, overlap = 120) {
  if (!text) return [];
  if (text.length <= chunkSize) return [text];

  const chunks: string[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const end = Math.min(text.length, cursor + chunkSize);
    const slice = text.slice(cursor, end);
    chunks.push(slice.trim());

    if (end === text.length) break;
    cursor = Math.max(end - overlap, cursor + 1);
  }

  return chunks.filter(Boolean);
}
