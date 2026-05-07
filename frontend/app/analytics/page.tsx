"use client";

import { AnalyticsOverview } from "@/components/analytics/analytics-overview";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/store/auth-store";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { useEffect, useState } from "react";
import { AnalyticsResponse } from "@/lib/types";
import { useRouter } from "next/navigation";

const fallback: AnalyticsResponse = {
  totalFocusMinutes: 840,
  totalSessions: 21,
  studyStreak: 6,
  history: [
    { day: "Mon", focusMinutes: 120, sessionsCompleted: 3 },
    { day: "Tue", focusMinutes: 90, sessionsCompleted: 2 },
    { day: "Wed", focusMinutes: 150, sessionsCompleted: 4 },
    { day: "Thu", focusMinutes: 180, sessionsCompleted: 5 }
  ]
};

export default function AnalyticsPage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [analytics, setAnalytics] = useState<AnalyticsResponse>(fallback);
  const [message, setMessage] = useState("Showing sample analytics until you sign in.");

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!session?.accessToken) {
      setMessage("Sign in to load your real study analytics.");
      return;
    }
    api.analytics(session.accessToken)
      .then((data) => {
        setAnalytics(data);
        setMessage("Live analytics synced from your account.");
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          clearSession();
          setMessage("Session expired. Please sign in again.");
          router.push("/login");
          return;
        }
        setMessage("We could not load your live analytics yet, so sample data is shown.");
      });
  }, [session, hydrated, clearSession, router]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Personal analytics</p>
        <h1 className="mt-3 font-display text-5xl font-bold text-ink">See how your focus is compounding.</h1>
        <p className="mt-3 text-sm text-slate-600">{message}</p>
      </div>
      <AnalyticsOverview analytics={analytics} />
      <Card className="mt-8">
        <h2 className="text-2xl font-semibold text-ink">Weekly history</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {analytics.history.map((entry) => (
            <div key={entry.day} className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">{entry.day}</p>
              <p className="mt-2 text-3xl font-semibold text-ink">{entry.focusMinutes}m</p>
              <p className="mt-1 text-sm text-slate-600">{entry.sessionsCompleted} sessions</p>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}
