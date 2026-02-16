import Link from "next/link";
import { ArrowRight, Bot, Building2, CheckCircle2, Clock3, FileText, LifeBuoy, ShieldCheck, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const steps = [
  {
    title: "Connect your website",
    copy: "We crawl your school pages and turn them into trusted AI-ready knowledge.",
    icon: Building2,
  },
  {
    title: "Upload your docs",
    copy: "Add newsletters, policies, calendars, and forms from one dashboard.",
    icon: FileText,
  },
  {
    title: "Switch on your parent portal",
    copy: "Parents get instant answers from a safe assistant trained on your approved content.",
    icon: Bot,
  },
];

const features = [
  {
    title: "Always-up-to-date answers",
    copy: "Latix references your website and current docs, so parents stop relying on old PDFs.",
    icon: Clock3,
  },
  {
    title: "Safe and controlled AI",
    copy: "Built-in guardrails prevent sensitive or student-specific advice and route to staff when needed.",
    icon: ShieldCheck,
  },
  {
    title: "Lead capture + escalation",
    copy: "Collect callback requests and direct sensitive topics to your office with audit visibility.",
    icon: LifeBuoy,
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="border-b border-slate-200 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <img src="/latix-logo.svg" alt="Latix" className="h-8 w-8 rounded-md" />
            <span className="text-base font-semibold">Latix for Schools</span>
          </div>
          <div className="flex items-center gap-3">
            <Link className={cn(buttonVariants({ variant: "ghost", size: "sm" }))} href="/auth/login">
              School Login
            </Link>
            <Link className={cn(buttonVariants({ variant: "default", size: "sm" }))} href="/auth/register">
              Start Today
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="mb-4 inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
            Built for K-12 front office teams
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Latix for Schools: an AI assistant for your parents.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            Answer parent questions 24/7 using your website and documents, while keeping your front office focused on what really matters.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth/register" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
              Start Today <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="#learn-more" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Learn More
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-sky-50 p-5 shadow-xl shadow-slate-200/60">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-slate-200/70">
              <CardHeader>
                <CardTitle className="text-sm text-slate-700">School Dashboard</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <div className="rounded-md bg-slate-100 p-2">Website synced: `school.edu.au`</div>
                <div className="rounded-md bg-slate-100 p-2">Documents indexed: 42</div>
                <div className="rounded-md bg-slate-100 p-2">Escalations configured</div>
              </CardContent>
            </Card>
            <Card className="border-slate-200/70">
              <CardHeader>
                <CardTitle className="text-sm text-slate-700">Parent Chat Portal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <div className="rounded-md bg-sky-50 p-2">Parent: What time does school start?</div>
                <div className="rounded-md bg-slate-100 p-2">Latix: School begins at 8:45am Monday to Friday.</div>
                <div className="rounded-md bg-slate-100 p-2">Source: 2026 Family Handbook</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="learn-more" className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <h2 className="text-2xl font-semibold text-slate-900">The problem schools face every week</h2>
          <p className="mt-4 max-w-3xl text-slate-600">
            Office teams spend hours answering repeat calls and emails about start times, uniforms, calendars, and policies. Parents often reference outdated documents. Latix gives families one reliable, always-available source of truth.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="mb-6 flex items-center gap-2 text-slate-700">
          <Sparkles className="h-4 w-4" />
          <p className="text-sm font-medium">How it works</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.title}>
                <CardHeader>
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">{step.copy}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="bg-white/90">
                <CardHeader>
                  <Icon className="h-5 w-5 text-slate-700" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">{feature.copy}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <p className="text-sm font-medium text-slate-500">Trusted by schools in Geelong & beyond</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-medium">Geelong North College</div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-medium">St Mary’s Primary</div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-medium">Western Bay School</div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <Card className="bg-slate-900 text-white">
          <CardContent className="flex flex-col gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-sky-100">Simple pricing</p>
              <h3 className="text-2xl font-semibold">Plans start from $100/month after a free trial.</h3>
            </div>
            <Link href="/auth/register" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "font-semibold")}>
              Start Free Trial
            </Link>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t border-slate-200 bg-white/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Latix for Schools</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-900">
              About
            </a>
            <a href="#" className="hover:text-slate-900">
              Contact
            </a>
            <a href="#" className="hover:text-slate-900">
              Privacy
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
