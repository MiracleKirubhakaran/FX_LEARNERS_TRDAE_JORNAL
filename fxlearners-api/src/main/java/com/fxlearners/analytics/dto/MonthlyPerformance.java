package com.fxlearners.analytics.dto;

import java.math.BigDecimal;

/** Net P&L and trade count for a single calendar month (e.g. "2026-08"). */
public record MonthlyPerformance(String month, BigDecimal netPnl, int trades) {
}
