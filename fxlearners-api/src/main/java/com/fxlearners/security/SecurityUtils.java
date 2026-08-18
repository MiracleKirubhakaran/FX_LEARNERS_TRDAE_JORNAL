package com.fxlearners.security;

import com.fxlearners.common.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Convenience access to the currently authenticated user. */
public final class SecurityUtils {

    private SecurityUtils() {
    }

    /** @return the authenticated user's id, or throws if the request is anonymous. */
    public static String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getPrincipal() == null || "anonymousUser".equals(auth.getPrincipal())) {
            throw new UnauthorizedException("Authentication required");
        }
        return auth.getName();
    }
}
