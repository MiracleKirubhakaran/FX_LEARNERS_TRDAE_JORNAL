package com.fxlearners.account.dto;

import com.fxlearners.account.Account;
import com.fxlearners.account.AccountType;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountResponse(
        String id,
        String accountName,
        AccountType accountType,
        String propFirmName,
        String broker,
        String baseCurrency,
        BigDecimal accountSize,
        Instant createdAt
) {
    public static AccountResponse from(Account a) {
        return new AccountResponse(
                a.getId(), a.getAccountName(), a.getAccountType(),
                a.getPropFirmName(), a.getBroker(), a.getBaseCurrency(),
                a.getAccountSize(), a.getCreatedAt());
    }
}
