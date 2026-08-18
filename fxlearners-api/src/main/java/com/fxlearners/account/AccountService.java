package com.fxlearners.account;

import com.fxlearners.account.dto.AccountRequest;
import com.fxlearners.account.dto.AccountResponse;
import com.fxlearners.common.exception.DuplicateResourceException;
import com.fxlearners.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Account CRUD, always scoped to the owning user. */
@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;

    public List<AccountResponse> list(String userId) {
        return accountRepository.findByUserId(userId).stream().map(AccountResponse::from).toList();
    }

    public AccountResponse get(String userId, String id) {
        return AccountResponse.from(require(userId, id));
    }

    public AccountResponse create(String userId, AccountRequest request) {
        if (accountRepository.existsByUserIdAndAccountName(userId, request.accountName().trim())) {
            throw new DuplicateResourceException("An account named '" + request.accountName() + "' already exists");
        }
        Account account = Account.builder()
                .id(UUID.randomUUID().toString())
                .userId(userId)
                .accountName(request.accountName().trim())
                .accountType(request.accountType())
                .propFirmName(request.propFirmName())
                .broker(request.broker())
                .baseCurrency(request.baseCurrency() == null || request.baseCurrency().isBlank()
                        ? "USD" : request.baseCurrency().trim())
                .accountSize(request.accountSize())
                .createdAt(Instant.now())
                .build();
        return AccountResponse.from(accountRepository.save(account));
    }

    public AccountResponse update(String userId, String id, AccountRequest request) {
        Account account = require(userId, id);
        account.setAccountName(request.accountName().trim());
        account.setAccountType(request.accountType());
        account.setPropFirmName(request.propFirmName());
        account.setBroker(request.broker());
        if (request.baseCurrency() != null && !request.baseCurrency().isBlank()) {
            account.setBaseCurrency(request.baseCurrency().trim());
        }
        account.setAccountSize(request.accountSize());
        return AccountResponse.from(accountRepository.save(account));
    }

    public void delete(String userId, String id) {
        if (!accountRepository.deleteByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Account", id);
        }
    }

    private Account require(String userId, String id) {
        return accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", id));
    }
}
