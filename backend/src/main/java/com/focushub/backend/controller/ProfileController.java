package com.focushub.backend.controller;

import com.focushub.backend.common.SecurityUtils;
import com.focushub.backend.dto.auth.ChangePasswordRequest;
import com.focushub.backend.dto.auth.PublicUserProfileResponse;
import com.focushub.backend.dto.auth.UpdateProfileRequest;
import com.focushub.backend.dto.auth.UserProfileResponse;
import com.focushub.backend.service.AuthService;
import jakarta.validation.Valid;
import java.util.UUID;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final AuthService authService;

    public ProfileController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public UserProfileResponse profile() {
        return authService.me(SecurityUtils.currentUserId());
    }

    @GetMapping("/{userId}")
    public PublicUserProfileResponse publicProfile(@PathVariable UUID userId) {
        return authService.publicProfile(userId);
    }

    @PutMapping
    public UserProfileResponse updateProfile(@RequestBody @Valid UpdateProfileRequest request) {
        return authService.updateProfile(SecurityUtils.currentUserId(), request);
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(@RequestBody @Valid ChangePasswordRequest request) {
        authService.changePassword(SecurityUtils.currentUserId(), request);
        return Map.of("message", "Password updated successfully");
    }
}
