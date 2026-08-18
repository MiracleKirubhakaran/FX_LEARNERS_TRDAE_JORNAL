package com.fxlearners.auth.dto;

import com.fxlearners.user.User;

/** Safe user projection — never exposes the password hash. */
public record UserResponse(String id, String name, String email) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }
}
