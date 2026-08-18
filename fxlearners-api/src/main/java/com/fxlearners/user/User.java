package com.fxlearners.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/** Application user. Credentials are stored as a BCrypt hash — never plaintext. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private String id;
    private String name;
    private String email;
    private String passwordHash;
    private Instant createdAt;
}
