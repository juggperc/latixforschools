import { cleanText } from "@/lib/text-processing";

type CrawledPage = {
  url: string;
  text: string;
  title: string;
};

function stripHtml(html: string) {
  return cleanText(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
}

function extractTitle(html: string) {
  const match = html.match(/<title>([\s\S]*?)<\/title>/i);
  return cleanText(match?.[1] || "Website page").slice(0, 120) || "Website page";
}

function extractLinks(html: string, baseUrl: URL) {
  const links: string[] = [];
  const regex = /href=["']([^"']+)["']/gi;

  let match = regex.exec(html);
  while (match) {
    const raw = match[1]?.trim();
    if (raw && !raw.startsWith("#") && !raw.startsWith("mailto:") && !raw.startsWith("tel:")) {
      try {
        const absolute = new URL(raw, baseUrl).toString();
        links.push(absolute);
      } catch {
        // Ignore invalid URL.
      }
    }
    match = regex.exec(html);
  }

  return links;
}

export async function crawlWebsite(startUrl: string, maxPages = 35): Promise<CrawledPage[]> {
  const root = new URL(startUrl);
  const queue: string[] = [root.toString()];
  const visited = new Set<string>();
  const pages: CrawledPage[] = [];

  while (queue.length > 0 && pages.length < maxPages) {
    const nextUrl = queue.shift();
    if (!nextUrl || visited.has(nextUrl)) continue;
    visited.add(nextUrl);

    let response: Response;
    try {
      response = await fetch(nextUrl, {
        headers: {
          "User-Agent": "LatixForSchoolsCrawler/1.0 (+https://latix.school)",
        },
      });
    } catch {
      continue;
    }

    if (!response.ok) continue;

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) continue;

    const html = await response.text();
    const text = stripHtml(html);
    if (text.length < 60) continue;

    pages.push({
      url: nextUrl,
      text,
      title: extractTitle(html),
    });

    const childLinks = extractLinks(html, new URL(nextUrl))
      .map((item) => {
        try {
          const parsed = new URL(item);
          parsed.hash = "";
          if (parsed.pathname.endsWith("/")) {
            parsed.pathname = parsed.pathname.slice(0, -1);
          }
          return parsed.toString();
        } catch {
          return null;
        }
      })
      .filter((item): item is string => Boolean(item))
      .filter((item) => {
        try {
          const parsed = new URL(item);
          return parsed.hostname === root.hostname;
        } catch {
          return false;
        }
      });

    for (const link of childLinks) {
      if (!visited.has(link) && !queue.includes(link) && queue.length < maxPages * 2) {
        queue.push(link);
      }
    }
  }

  return pages;
}
