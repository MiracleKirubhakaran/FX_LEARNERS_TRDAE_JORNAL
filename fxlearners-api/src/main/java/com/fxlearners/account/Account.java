package com.fxlearners.account;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

/** A trading account owned by a user (personal or prop firm). */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Account {
    private String id;
    private String userId;
    private String accountName;
    private AccountType accountType;
    private String propFirmName;
    private String broker;
    private String baseCurrency;
    private BigDecimal accountSize;
    private Instant createdAt;
}
