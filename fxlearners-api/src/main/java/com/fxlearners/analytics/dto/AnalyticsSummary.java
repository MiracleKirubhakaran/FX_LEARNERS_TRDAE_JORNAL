package com.fxlearners.analytics.dto;

import java.math.BigDecimal;
import java.util.List;

/** Aggregated dashboard metrics for a user (optionally filtered to one account). */
public record AnalyticsSummary(
        int totalTrades,
        int winningTrades,
        int losingTrades,
        double winRate,
        BigDecimal totalProfit,
        BigDecimal totalLoss,
        BigDecimal netPnl,
        BigDecimal bestTrade,
        BigDecimal worstTrade,
        // null represents an "infinite" profit factor (winners, zero losses)
        Double profitFactor,
        BigDecimal avgWin,
        BigDecimal avgLoss,
        List<MonthlyPerformance> monthlyPerformance
) {
}
