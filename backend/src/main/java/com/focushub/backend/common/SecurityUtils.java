package com.focushub.backend.common;

import com.focushub.backend.security.AppUserPrincipal;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static UUID currentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AppUserPrincipal principal)) {
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principal.getId();
    }
}

