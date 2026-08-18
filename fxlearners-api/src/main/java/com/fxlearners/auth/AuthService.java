package com.fxlearners.auth;

import com.fxlearners.account.Account;
import com.fxlearners.account.AccountRepository;
import com.fxlearners.account.AccountType;
import com.fxlearners.auth.dto.AuthResponse;
import com.fxlearners.auth.dto.LoginRequest;
import com.fxlearners.auth.dto.RegisterRequest;
import com.fxlearners.auth.dto.UserResponse;
import com.fxlearners.common.exception.DuplicateResourceException;
import com.fxlearners.common.exception.ResourceNotFoundException;
import com.fxlearners.common.exception.UnauthorizedException;
import com.fxlearners.security.JwtService;
import com.fxlearners.user.User;
import com.fxlearners.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

/** Registration, login, and current-user resolution. */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /** Create a user, provision a default Personal account, and return an access token. */
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .id(UUID.randomUUID().toString())
                .name(request.name().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .createdAt(Instant.now())
                .build();
        userRepository.save(user);

        accountRepository.save(Account.builder()
                .id(UUID.randomUUID().toString())
                .userId(user.getId())
                .accountName("Personal")
                .accountType(AccountType.PERSONAL)
                .baseCurrency("USD")
                .createdAt(Instant.now())
                .build());

        log.info("Registered user {}", email);
        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }
        return buildAuthResponse(user);
    }

    public UserResponse currentUser(String userId) {
        return userRepository.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, UserResponse.from(user));
    }
}
