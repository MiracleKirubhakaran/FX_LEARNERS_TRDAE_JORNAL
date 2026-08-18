package com.fxlearners.account.dto;

import com.fxlearners.account.AccountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

/** Create/update payload for an account. */
public record AccountRequest(
        @NotBlank(message = "Account name is required")
        String accountName,

        @NotNull(message = "Account type is required")
        AccountType accountType,

        String propFirmName,
        String broker,
        String baseCurrency,

        @PositiveOrZero(message = "Account size cannot be negative")
        BigDecimal accountSize
) {
}
