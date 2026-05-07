package com.focushub.backend.dto.chat;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public record ChatMessageRequest(
        UUID roomId,
        UUID senderId,
        @NotBlank String content
) {
}
