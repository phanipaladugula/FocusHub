package com.focushub.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 50) String username,
        @Size(max = 240) String bio,
        @Size(max = 200) String studyInterests,
        @Size(max = 500) String avatar
) {
}
