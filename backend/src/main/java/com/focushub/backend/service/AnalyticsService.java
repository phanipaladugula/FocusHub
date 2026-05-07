package com.focushub.backend.service;

import com.focushub.backend.dto.analytics.AnalyticsResponse;
import com.focushub.backend.model.UserAnalytics;
import com.focushub.backend.repository.StudySessionRepository;
import com.focushub.backend.repository.UserAnalyticsRepository;
import com.focushub.backend.repository.UserRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsService {

    private final UserAnalyticsRepository analyticsRepository;
    private final UserRepository userRepository;
    private final StudySessionRepository sessionRepository;

    public AnalyticsService(
            UserAnalyticsRepository analyticsRepository,
            UserRepository userRepository,
            StudySessionRepository sessionRepository
    ) {
        this.analyticsRepository = analyticsRepository;
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
    }

    public AnalyticsResponse userAnalytics(UUID userId) {
        var history = analyticsRepository.findByUserIdOrderByDayAsc(userId);
        int focusMinutes = history.stream().mapToInt(UserAnalytics::getFocusMinutes).sum();
        int sessions = history.stream().mapToInt(UserAnalytics::getSessionsCompleted).sum();
        int streak = userRepository.findById(userId).map(user -> user.getStreak()).orElse(0);

        return new AnalyticsResponse(
                focusMinutes,
                sessions,
                streak,
                history.stream()
                        .map(item -> new AnalyticsResponse.DayStat(
                                item.getDay().toString(),
                                item.getFocusMinutes(),
                                item.getSessionsCompleted()))
                        .toList()
        );
    }

    public AnalyticsResponse roomAnalytics(UUID roomId) {
        var sessions = sessionRepository.findByRoomId(roomId);
        int totalMinutes = sessions.stream().mapToInt(session -> session.getDurationMinutes() == null ? 0 : session.getDurationMinutes()).sum();
        return new AnalyticsResponse(
                totalMinutes,
                sessions.size(),
                0,
                sessions.stream()
                        .filter(session -> session.getStartedAt() != null)
                        .map(session -> new AnalyticsResponse.DayStat(
                                session.getStartedAt().toString(),
                                session.getDurationMinutes() == null ? 0 : session.getDurationMinutes(),
                                1))
                        .toList()
        );
    }
}
