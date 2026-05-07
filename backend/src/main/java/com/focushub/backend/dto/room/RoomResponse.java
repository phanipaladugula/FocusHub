package com.focushub.backend.dto.room;

import com.focushub.backend.model.RoomType;
import java.time.Instant;
import java.util.UUID;

public record RoomResponse(
        UUID id,
        String name,
        String description,
        UUID hostId,
        boolean privateRoom,
        int maxMembers,
        RoomType roomType,
        String tags,
        String inviteCode,
        Instant createdAt
) {
}
