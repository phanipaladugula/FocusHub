package com.focushub.backend.dto.room;

import jakarta.validation.constraints.NotBlank;

public record JoinPrivateRoomRequest(@NotBlank String inviteCode) {
}
