package com.focushub.backend.service;

import com.focushub.backend.dto.auth.AuthRequest;
import com.focushub.backend.dto.auth.AuthResponse;
import com.focushub.backend.dto.auth.ChangePasswordRequest;
import com.focushub.backend.dto.auth.PublicUserProfileResponse;
import com.focushub.backend.dto.auth.RegisterRequest;
import com.focushub.backend.dto.auth.UpdateProfileRequest;
import com.focushub.backend.dto.auth.UserProfileResponse;
import com.focushub.backend.common.ApiException;
import com.focushub.backend.model.RefreshToken;
import com.focushub.backend.model.User;
import com.focushub.backend.model.UserRole;
import com.focushub.backend.repository.RefreshTokenRepository;
import com.focushub.backend.repository.UserRepository;
import com.focushub.backend.security.JwtProperties;
import com.focushub.backend.security.JwtService;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            JwtProperties jwtProperties
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already in use");
        }
        if (userRepository.existsByUsername(request.username())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already in use");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setAvatar("https://api.dicebear.com/9.x/notionists/svg?seed=" + request.username());
        user.setBio("Focused learner building momentum.");
        user.setStudyInterests("Productivity, Study With Me");
        user.setRole(UserRole.STUDENT);
        userRepository.save(user);

        return issueTokens(user);
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        return issueTokens(user);
    }

    public AuthResponse refresh(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .filter(saved -> saved.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));
        User user = userRepository.findById(refreshToken.getUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return issueTokens(user);
    }

    public void logout(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshTokenRepository::delete);
    }

    public UserProfileResponse me(java.util.UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return toProfile(user);
    }

    public PublicUserProfileResponse publicProfile(java.util.UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return new PublicUserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getAvatar(),
                user.getBio(),
                user.getStudyInterests(),
                user.getRole()
        );
    }

    public UserProfileResponse updateProfile(java.util.UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        userRepository.findByUsername(request.username())
                .filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> {
                    throw new ApiException(HttpStatus.CONFLICT, "Username already in use");
                });

        user.setUsername(request.username().trim());
        user.setBio(request.bio());
        user.setStudyInterests(request.studyInterests());
        if (request.avatar() != null && !request.avatar().isBlank()) {
            user.setAvatar(request.avatar());
        }
        userRepository.save(user);

        return toProfile(user);
    }

    public void changePassword(java.util.UUID userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private UserProfileResponse toProfile(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getAvatar(),
                user.getBio(),
                user.getStreak(),
                user.getStudyHours(),
                user.getProductivityScore(),
                user.getStudyInterests(),
                user.getRole()
        );
    }

    private AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail());
        String refreshTokenValue = jwtService.generateRefreshToken(user.getId());

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setToken(refreshTokenValue);
        refreshToken.setUserId(user.getId());
        refreshToken.setExpiresAt(Instant.now().plusSeconds(jwtProperties.refreshExpirationDays() * 24 * 60 * 60));
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), accessToken, refreshTokenValue);
    }
}
