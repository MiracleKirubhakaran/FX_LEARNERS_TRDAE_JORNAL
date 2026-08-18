package com.fxlearners.account;

import java.util.List;
import java.util.Optional;

/** Persistence abstraction for accounts, scoped by owning user. */
public interface AccountRepository {

    Account save(Account account);

    List<Account> findByUserId(String userId);

    Optional<Account> findByIdAndUserId(String id, String userId);

    boolean deleteByIdAndUserId(String id, String userId);

    boolean existsByUserIdAndAccountName(String userId, String accountName);
}
