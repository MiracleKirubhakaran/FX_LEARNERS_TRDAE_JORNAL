package com.fxlearners.auth.dto;

/** Returned on successful register/login: the access token plus the user profile. */
public record AuthResponse(String token, UserResponse user) {
}
