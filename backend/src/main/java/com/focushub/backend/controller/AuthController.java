package com.focushub.backend.controller;

import com.focushub.backend.dto.auth.AuthRequest;
import com.focushub.backend.dto.auth.AuthResponse;
import com.focushub.backend.dto.auth.RegisterRequest;
import com.focushub.backend.dto.auth.UserProfileResponse;
import com.focushub.backend.common.SecurityUtils;
import com.focushub.backend.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@RequestBody @Valid RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody @Valid AuthRequest request) {
        return authService.login(request);
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(@RequestBody Map<String, String> request) {
        return authService.refresh(request.get("refreshToken"));
    }

    @PostMapping("/logout")
    public Map<String, String> logout(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");
        if (refreshToken != null && !refreshToken.isBlank()) {
            authService.logout(refreshToken);
        }
        return Map.of("message", "Logged out successfully");
    }

    @GetMapping("/me")
    public UserProfileResponse me() {
        return authService.me(SecurityUtils.currentUserId());
    }
}
