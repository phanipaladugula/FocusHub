package com.focushub.backend.dto.auth;

import com.focushub.backend.model.UserRole;
import java.util.UUID;

public record UserProfileResponse(
        UUID userId,
        String username,
        String email,
        String avatar,
        String bio,
        int streak,
        double studyHours,
        int productivityScore,
        String studyInterests,
        UserRole role
) {
}

