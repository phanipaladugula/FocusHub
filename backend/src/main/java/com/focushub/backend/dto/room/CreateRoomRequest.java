package com.focushub.backend.dto.room;

import com.focushub.backend.model.RoomType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateRoomRequest(
        @NotBlank String name,
        String description,
        boolean privateRoom,
        @Min(2) @Max(100) int maxMembers,
        RoomType roomType,
        String tags
) {
}
