package com.focushub.backend.dto.session;

import java.time.Instant;
import java.util.UUID;

public record TimerCommand(
        UUID roomId,
        int focusMinutes,
        int breakMinutes,
        String mode,
        boolean paused,
        int remainingSeconds,
        Instant startedAt
) {
}
