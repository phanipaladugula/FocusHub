package com.focushub.backend.dto.auth;

import com.focushub.backend.model.UserRole;
import java.util.UUID;

public record AuthResponse(
        UUID userId,
        String username,
        String email,
        UserRole role,
        String accessToken,
        String refreshToken
) {
}
