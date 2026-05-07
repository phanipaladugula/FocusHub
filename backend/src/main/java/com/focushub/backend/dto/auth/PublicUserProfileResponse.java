package com.focushub.backend.dto.auth;

import com.focushub.backend.model.UserRole;
import java.util.UUID;

public record PublicUserProfileResponse(
        UUID userId,
        String username,
        String avatar,
        String bio,
        String studyInterests,
        UserRole role
) {
}
