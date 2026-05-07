import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flame, MessageSquare, TimerReset, Trophy } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero-wash">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="mb-4 inline-flex rounded-full bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-ocean">
            Real-time study rooms for serious focus
          </p>
          <h1 className="max-w-3xl font-display text-5xl font-bold leading-tight text-ink md:text-7xl">
            Build momentum with live focus sessions, shared accountability, and calm collaboration.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            FocusHub brings Pomodoro rooms, presence, chat, streaks, and analytics into one beautiful workspace for students and professionals.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/register">
              <Button>Launch Your First Room</Button>
            </Link>
            <Link href="/dashboard" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">
              Explore the Dashboard
            </Link>
          </div>
        </div>
        <Card className="grid gap-5 bg-white/90">
          {[
            { icon: TimerReset, title: "Shared timers", body: "Hosts can sync Pomodoro cycles for everyone in the room." },
            { icon: MessageSquare, title: "Live communication", body: "Fast room chat with message history and presence events." },
            { icon: Flame, title: "Streaks and habits", body: "Track daily focus minutes and build consistency over time." },
            { icon: Trophy, title: "Motivating analytics", body: "See your study rhythm, session count, and room performance." }
          ].map((item) => (
            <div key={item.title} className="flex gap-4 rounded-3xl bg-slate-50 p-5">
              <item.icon className="mt-1 h-6 w-6 text-coral" />
              <div>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </section>
  );
}

