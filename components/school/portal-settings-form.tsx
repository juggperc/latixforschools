"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  school: {
    slug: string;
    logoUrl: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
    websiteUrl: string | null;
  };
  settings: {
    escalationEmail: string | null;
    escalationPhone: string | null;
    personalityTone: string;
    maxContextTokens: number;
    safetyConfig: { escalationTemplate?: string } | null;
  };
};

export function PortalSettingsForm({ school, settings }: Props) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState(school.logoUrl || "");
  const [portalUrl, setPortalUrl] = useState(`https://latix.school/p/${school.slug}`);

  useEffect(() => {
    setPortalUrl(`${window.location.origin}/p/${school.slug}`);
  }, [school.slug]);

  async function onUploadLogo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsUploadingLogo(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/school/logo-upload", {
      method: "POST",
      body: formData,
    });

    const data = (await response.json().catch(() => null)) as { error?: string; logoUrl?: string } | null;
    setIsUploadingLogo(false);

    if (!response.ok) {
      setFeedback(data?.error || "Logo upload failed.");
      return;
    }

    setLogoUrl(data?.logoUrl || "");
    setFeedback("Logo uploaded.");
    router.refresh();
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);

    const payload = {
      websiteUrl: formData.get("websiteUrl")?.toString() || "",
      logoUrl,
      primaryColor: formData.get("primaryColor")?.toString() || "#0f172a",
      secondaryColor: formData.get("secondaryColor")?.toString() || "#38bdf8",
      personalityTone: formData.get("personalityTone")?.toString() || "",
      escalationEmail: formData.get("escalationEmail")?.toString() || "",
      escalationPhone: formData.get("escalationPhone")?.toString() || "",
      escalationTemplate: formData.get("escalationTemplate")?.toString() || "",
      maxContextTokens: Number(formData.get("maxContextTokens")?.toString() || "3000"),
      allowAfterHoursResponses: true,
    };

    const response = await fetch("/api/school/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    setIsSaving(false);

    if (!response.ok) {
      setFeedback(data?.error || "Unable to save settings.");
      return;
    }

    setFeedback("Portal settings saved.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Parent Portal URL</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{portalUrl}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {logoUrl ? <img src={logoUrl} alt="School logo" className="h-12 w-12 rounded-md border border-slate-200 bg-white p-1" /> : null}
          <form onSubmit={onUploadLogo} className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label htmlFor="logoFile">Logo upload</Label>
              <Input id="logoFile" name="file" type="file" accept="image/*" required />
            </div>
            <Button type="submit" variant="outline" disabled={isUploadingLogo}>
              {isUploadingLogo ? "Uploading..." : "Upload logo"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Portal behavior</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary color</Label>
                <Input id="primaryColor" name="primaryColor" type="color" defaultValue={school.primaryColor || "#0f172a"} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="secondaryColor">Secondary color</Label>
                <Input id="secondaryColor" name="secondaryColor" type="color" defaultValue={school.secondaryColor || "#38bdf8"} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="websiteUrl">Website URL</Label>
              <Input id="websiteUrl" name="websiteUrl" defaultValue={school.websiteUrl || ""} placeholder="https://your-school.edu.au" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="personalityTone">Personality tone</Label>
              <Textarea
                id="personalityTone"
                name="personalityTone"
                defaultValue={settings.personalityTone}
                placeholder="Friendly, respectful, and concise"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="escalationEmail">Escalation email</Label>
                <Input id="escalationEmail" name="escalationEmail" defaultValue={settings.escalationEmail || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="escalationPhone">Escalation phone</Label>
                <Input id="escalationPhone" name="escalationPhone" defaultValue={settings.escalationPhone || ""} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="escalationTemplate">Escalation response snippet</Label>
              <Textarea
                id="escalationTemplate"
                name="escalationTemplate"
                defaultValue={settings.safetyConfig?.escalationTemplate || ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxContextTokens">Max context tokens</Label>
              <Input id="maxContextTokens" name="maxContextTokens" type="number" defaultValue={settings.maxContextTokens} min={500} max={10000} />
            </div>

            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Embed snippet</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-slate-900 p-3 text-xs text-slate-100">
            {`<script src="https://latix.school/widget.js" data-school="${school.slug}"></script>`}
          </pre>
        </CardContent>
      </Card>

      {feedback ? <p className="text-sm text-slate-700">{feedback}</p> : null}
    </div>
  );
}
