import { Hero } from "@/components/sections/hero";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, Video, ShieldCheck } from "lucide-react";

const features = [
  {
    title: "Structured focus",
    body: "Run synchronized Pomodoro sessions with hosts controlling study cycles and break windows."
  },
  {
    title: "Live accountability",
    body: "See who is active, chatting, and showing up consistently inside each room."
  },
  {
    title: "Actionable analytics",
    body: "Understand your patterns with focus minutes, session totals, streaks, and room participation."
  }
];

export default function HomePage() {
  return (
    <main>
      <Hero />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <h2 className="text-2xl font-semibold text-ink">{feature.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{feature.body}</p>
            </Card>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold">Start focused collaboration in under a minute</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <Users className="h-5 w-5 text-cyan-300" />
                <p className="mt-2 font-medium">Create or join</p>
                <p className="mt-1 text-sm text-white/80">Launch public rooms or join private sessions by invite code.</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <Video className="h-5 w-5 text-cyan-300" />
                <p className="mt-2 font-medium">Collaborate live</p>
                <p className="mt-1 text-sm text-white/80">Share camera, voice, and screen with structured room controls.</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <ShieldCheck className="h-5 w-5 text-cyan-300" />
                <p className="mt-2 font-medium">Track progress</p>
                <p className="mt-1 text-sm text-white/80">Build streaks and see productivity signals from each session.</p>
              </div>
            </div>
          </Card>
          <Card>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Get started</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink">Focus better, together</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Create your account to host rooms, save your study analytics, and build long-term momentum with your group.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register">
                <Button>Create free account</Button>
              </Link>
              <Link href="/login" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">
                I already have an account
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}

