import { Card } from "@/components/ui/card";
import { AnalyticsResponse } from "@/lib/types";
import { minutesToHours } from "@/lib/utils";

export function AnalyticsOverview({ analytics }: { analytics: AnalyticsResponse }) {
  const cards = [
    { label: "Total focus", value: minutesToHours(analytics.totalFocusMinutes) },
    { label: "Sessions", value: String(analytics.totalSessions) },
    { label: "Streak", value: `${analytics.studyStreak} days` }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label}>
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-3 text-4xl font-semibold text-ink">{card.value}</p>
        </Card>
      ))}
    </div>
  );
}

