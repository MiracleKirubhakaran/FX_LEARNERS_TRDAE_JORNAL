package com.fxlearners.user;

import java.util.Optional;

/**
 * Persistence abstraction for users. The CSV implementation is Phase 1; a JPA
 * implementation drops in for Phase 2 without touching callers.
 */
public interface UserRepository {

    User save(User user);

    Optional<User> findById(String id);

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
