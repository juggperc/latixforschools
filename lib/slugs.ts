import { prisma } from "@/lib/prisma";

function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createUniqueSchoolSlug(input: string) {
  const base = normalizeSlug(input) || "school";
  let slug = base;
  let count = 1;

  while (true) {
    const exists = await prisma.school.findUnique({ where: { slug } });
    if (!exists) return slug;
    count += 1;
    slug = `${base}-${count}`;
  }
}
