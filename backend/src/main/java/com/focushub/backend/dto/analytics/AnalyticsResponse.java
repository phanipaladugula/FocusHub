package com.focushub.backend.dto.analytics;

import java.util.List;

public record AnalyticsResponse(
        int totalFocusMinutes,
        int totalSessions,
        int studyStreak,
        List<DayStat> history
) {
    public record DayStat(String day, int focusMinutes, int sessionsCompleted) {
    }
}
