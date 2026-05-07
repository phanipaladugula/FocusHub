package com.focushub.backend.service;

import com.focushub.backend.dto.session.TimerCommand;
import com.focushub.backend.model.StudySession;
import com.focushub.backend.repository.StudySessionRepository;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class TimerService {

    private final StudySessionRepository sessionRepository;
    private final Map<UUID, TimerCommand> timerState = new HashMap<>();

    public TimerService(StudySessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public synchronized TimerCommand update(UUID roomId, TimerCommand command) {
        int normalizedRemainingSeconds = command.remainingSeconds() > 0
                ? command.remainingSeconds()
                : command.focusMinutes() * 60;
        TimerCommand normalized = new TimerCommand(
                roomId,
                command.focusMinutes(),
                command.breakMinutes(),
                command.mode(),
                command.paused(),
                normalizedRemainingSeconds,
                command.startedAt() == null ? Instant.now() : command.startedAt()
        );
        timerState.put(roomId, normalized);

        sessionRepository.findByRoomIdAndActiveTrue(roomId).ifPresentOrElse(existing -> {
            existing.setDurationMinutes(normalized.focusMinutes());
            sessionRepository.save(existing);
        }, () -> {
            StudySession session = new StudySession();
            session.setRoomId(roomId);
            session.setStartedAt(normalized.startedAt());
            session.setDurationMinutes(normalized.focusMinutes());
            session.setActive(true);
            sessionRepository.save(session);
        });

        return normalized;
    }

    public synchronized void complete(UUID roomId) {
        sessionRepository.findByRoomIdAndActiveTrue(roomId).ifPresent(session -> {
            session.setActive(false);
            session.setEndedAt(Instant.now());
            sessionRepository.save(session);
        });
    }

    public synchronized TimerCommand current(UUID roomId) {
        return timerState.getOrDefault(roomId, new TimerCommand(roomId, 25, 5, "pomodoro", true, 25 * 60, Instant.now()));
    }
}
