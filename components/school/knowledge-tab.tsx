"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { daysBetween, formatDate } from "@/lib/utils";

type DocumentItem = {
  id: string;
  title: string;
  url: string | null;
  sourceType: "upload" | "website_crawl";
  createdAt: string;
};

type Props = {
  documents: DocumentItem[];
  initialWebsiteUrl?: string | null;
};

export function KnowledgeTab({ documents, initialWebsiteUrl }: Props) {
  const router = useRouter();
  const [websiteUrl, setWebsiteUrl] = useState(initialWebsiteUrl || "");
  const [isCrawling, setIsCrawling] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const orderedDocs = useMemo(
    () => [...documents].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
    [documents],
  );

  async function crawlWebsite() {
    if (!websiteUrl.trim()) return;

    setIsCrawling(true);
    setFeedback(null);

    const response = await fetch("/api/school/site-crawl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ websiteUrl }),
    });

    const data = (await response.json().catch(() => null)) as { error?: string; pagesIndexed?: number } | null;

    setIsCrawling(false);

    if (!response.ok) {
      setFeedback(data?.error || "Crawl failed.");
      return;
    }

    setFeedback(`Crawl complete. ${data?.pagesIndexed || 0} pages processed.`);
    router.refresh();
  }

  async function uploadDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsUploading(true);
    setFeedback(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const response = await fetch("/api/school/upload", {
      method: "POST",
      body: formData,
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    setIsUploading(false);

    if (!response.ok) {
      setFeedback(data?.error || "Upload failed.");
      return;
    }

    form.reset();
    setFeedback("Document uploaded and indexed.");
    router.refresh();
  }

  async function reprocess(documentId: string) {
    setFeedback(null);
    const response = await fetch(`/api/school/documents/${documentId}/reprocess`, {
      method: "POST",
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setFeedback(data?.error || "Reprocess failed.");
      return;
    }

    setFeedback("Document re-processed.");
    router.refresh();
  }

  async function removeDocument(documentId: string) {
    setFeedback(null);
    const response = await fetch(`/api/school/documents/${documentId}`, {
      method: "DELETE",
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setFeedback(data?.error || "Delete failed.");
      return;
    }

    setFeedback("Document deleted.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Connect school website</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="websiteUrl">Website URL</Label>
              <Input
                id="websiteUrl"
                value={websiteUrl}
                onChange={(event) => setWebsiteUrl(event.target.value)}
                placeholder="https://your-school.edu.au"
              />
            </div>
            <Button onClick={crawlWebsite} disabled={isCrawling}>
              {isCrawling ? "Crawling..." : "Crawl Website"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upload documents</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={uploadDocument} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="title">Document title</Label>
              <Input id="title" name="title" placeholder="2026 Parent Handbook" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file">File (PDF, DOCX, TXT)</Label>
              <Input id="file" name="file" type="file" accept=".pdf,.docx,.txt" required />
            </div>
            <Button type="submit" disabled={isUploading}>
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {feedback ? <p className="text-sm text-slate-700">{feedback}</p> : null}

      <Card>
        <CardHeader>
          <CardTitle>Knowledge documents</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {orderedDocs.length === 0 ? (
            <p className="text-sm text-slate-500">No documents indexed yet.</p>
          ) : (
            orderedDocs.map((doc) => {
              const created = new Date(doc.createdAt);
              const outdated = daysBetween(new Date(), created) > 30;

              return (
                <div key={doc.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-900">{doc.title || doc.url || "Untitled"}</p>
                    <Badge variant="secondary">{doc.sourceType === "upload" ? "Upload" : "Website"}</Badge>
                    {outdated ? <Badge variant="warning">May be outdated</Badge> : null}
                  </div>
                  <p className="text-xs text-slate-500">Created {formatDate(created)}</p>
                  {doc.url ? <p className="mt-1 text-xs text-slate-500 break-all">{doc.url}</p> : null}
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => reprocess(doc.id)}>
                      Re-process
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => removeDocument(doc.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
