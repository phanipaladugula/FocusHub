package com.focushub.backend.dto.websocket;

import java.util.UUID;

public record RoomSignalMessage(
        UUID roomId,
        UUID senderId,
        UUID targetId,
        String signalType,
        String sdp,
        String candidate,
        String mid,
        Integer lineIndex
) {
}
