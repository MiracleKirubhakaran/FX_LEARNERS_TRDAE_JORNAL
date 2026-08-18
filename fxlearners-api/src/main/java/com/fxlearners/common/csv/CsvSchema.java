package com.fxlearners.common.csv;

/**
 * Central definition of CSV file names and their column order.
 *
 * <p>These headers ARE the Phase 1 schema and map 1:1 to the Phase 2 MySQL tables,
 * so any change here is a schema migration. Column order here is the authoritative
 * write order used by {@link CsvFileStore}.
 */
public final class CsvSchema {

    private CsvSchema() {
    }

    // ----- users.csv -----
    public static final String USERS_FILE = "users.csv";
    public static final String[] USERS_HEADERS = {
            "id", "name", "email", "passwordHash", "createdAt"
    };

    // ----- accounts.csv -----
    public static final String ACCOUNTS_FILE = "accounts.csv";
    public static final String[] ACCOUNTS_HEADERS = {
            "id", "userId", "accountName", "accountType", "propFirmName",
            "broker", "baseCurrency", "accountSize", "createdAt"
    };

    // ----- trades.csv -----
    public static final String TRADES_FILE = "trades.csv";
    public static final String[] TRADES_HEADERS = {
            "id", "userId", "accountId", "tradeDate", "symbol", "assetClass",
            "direction", "entryPrice", "exitPrice", "quantity", "stopLoss",
            "takeProfit", "pnl", "pnlManual", "strategy", "notes",
            "emotion", "mood", "screenshotUrl", "grade", "followedRules", "riskPct",
            "source", "status", "createdAt", "updatedAt"
    };
}
