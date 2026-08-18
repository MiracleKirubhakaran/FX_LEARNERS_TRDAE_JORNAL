package com.fxlearners.trade.dto;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Create/update payload for a trade. P&L is auto-computed unless {@code pnlManual} is set. */
public record TradeRequest(
        @NotNull(message = "Trade date is required")
        LocalDate tradeDate,

        @NotBlank(message = "Account is required")
        String accountId,

        @NotBlank(message = "Symbol is required")
        String symbol,

        @NotNull(message = "Asset class is required")
        AssetClass assetClass,

        @NotNull(message = "Direction is required")
        Direction direction,

        @NotNull(message = "Entry price is required")
        BigDecimal entryPrice,

        BigDecimal exitPrice,

        @NotNull(message = "Quantity is required")
        @Positive(message = "Quantity must be greater than zero")
        BigDecimal quantity,

        BigDecimal stopLoss,
        BigDecimal takeProfit,
        boolean pnlManual,
        BigDecimal pnl,
        String strategy,
        String notes,
        String emotion,
        Integer mood,
        String screenshotUrl,
        String grade,
        Boolean followedRules,
        Double riskPct,
        String source
) {
}
