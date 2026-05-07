package com.focushub.backend.dto.websocket;

import java.util.Set;
import java.util.UUID;

public record PresenceEvent(
        UUID roomId,
        UUID userId,
        int onlineCount,
        Set<UUID> participantIds
) {
}
