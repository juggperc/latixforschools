"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Props = {
  schoolSlug: string;
  primaryColor: string;
  secondaryColor: string;
};

function getStoredSessionId(storageKey: string) {
  const existing = localStorage.getItem(storageKey);
  if (existing) return existing;

  const generated = `sess_${crypto.randomUUID().replace(/-/g, "")}`;
  localStorage.setItem(storageKey, generated);
  return generated;
}

export function ParentChat({ schoolSlug, primaryColor, secondaryColor }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi there! I’m Latix. Ask me a question about school times, policies, uniforms, or events.",
    },
  ]);
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [leadMessage, setLeadMessage] = useState<string | null>(null);

  const storageKey = useMemo(() => `latix_session_${schoolSlug}`, [schoolSlug]);

  useEffect(() => {
    setSessionId(getStoredSessionId(storageKey));
  }, [storageKey]);

  async function onSend(event: FormEvent) {
    event.preventDefault();
    if (!prompt.trim() || !sessionId) return;

    const userMessage = prompt.trim();
    setPrompt("");
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    const response = await fetch(`/api/chat/${schoolSlug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: userMessage,
        sessionId,
      }),
    });

    const data = (await response.json().catch(() => null)) as { reply?: string; error?: string } | null;

    setIsLoading(false);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: data?.reply || data?.error || "I’m not sure, please contact the school.",
      },
    ]);
  }

  async function onLeadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLeadMessage(null);

    const formData = new FormData(event.currentTarget);

    const response = await fetch(`/api/chat/${schoolSlug}/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        parentName: formData.get("parentName")?.toString() || undefined,
        parentEmail: formData.get("parentEmail")?.toString() || undefined,
        parentPhone: formData.get("parentPhone")?.toString() || undefined,
        message: formData.get("message")?.toString() || "",
      }),
    });

    if (!response.ok) {
      setLeadMessage("Unable to submit right now.");
      return;
    }

    event.currentTarget.reset();
    setLeadMessage("Thanks, your message has been sent to the school office.");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="max-h-[540px] space-y-4 overflow-y-auto p-4">
          {messages.map((message, idx) => (
            <div key={`${message.role}-${idx}`} className={message.role === "user" ? "text-right" : "text-left"}>
              <div
                className="inline-block max-w-[90%] rounded-2xl px-4 py-3 text-sm"
                style={{
                  backgroundColor: message.role === "user" ? primaryColor : "#f1f5f9",
                  color: message.role === "user" ? "#ffffff" : "#0f172a",
                }}
              >
                {message.content}
              </div>
            </div>
          ))}
          {isLoading ? <p className="text-sm text-slate-500">Latix is thinking...</p> : null}
        </div>
        <form onSubmit={onSend} className="border-t border-slate-200 p-4">
          <div className="flex gap-2">
            <Input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask a question..." />
            <Button type="submit" disabled={isLoading} style={{ backgroundColor: secondaryColor }}>
              Send
            </Button>
          </div>
        </form>
      </section>

      <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-base font-semibold">Need a callback?</h3>
        <p className="mt-1 text-sm text-slate-600">Leave your details and the school office can follow up.</p>
        <form onSubmit={onLeadSubmit} className="mt-4 space-y-3">
          <Input name="parentName" placeholder="Parent name" />
          <Input name="parentEmail" type="email" placeholder="Parent email" />
          <Input name="parentPhone" placeholder="Parent phone" />
          <Textarea name="message" placeholder="How can the school help?" required minLength={2} />
          <Button type="submit" className="w-full">
            Submit
          </Button>
        </form>
        {leadMessage ? <p className="mt-3 text-sm text-slate-700">{leadMessage}</p> : null}
      </aside>
    </div>
  );
}
