package com.fxlearners.trade.dto;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import com.fxlearners.trade.Trade;
import com.fxlearners.trade.TradeStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record TradeResponse(
        String id,
        String accountId,
        LocalDate tradeDate,
        String symbol,
        AssetClass assetClass,
        Direction direction,
        BigDecimal entryPrice,
        BigDecimal exitPrice,
        BigDecimal quantity,
        BigDecimal stopLoss,
        BigDecimal takeProfit,
        BigDecimal pnl,
        boolean pnlManual,
        String strategy,
        String notes,
        String emotion,
        Integer mood,
        String screenshotUrl,
        String grade,
        Boolean followedRules,
        Double riskPct,
        String source,
        TradeStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    public static TradeResponse from(Trade t) {
        return new TradeResponse(
                t.getId(), t.getAccountId(), t.getTradeDate(), t.getSymbol(),
                t.getAssetClass(), t.getDirection(), t.getEntryPrice(), t.getExitPrice(),
                t.getQuantity(), t.getStopLoss(), t.getTakeProfit(), t.getPnl(),
                t.isPnlManual(), t.getStrategy(), t.getNotes(),
                t.getEmotion(), t.getMood(), t.getScreenshotUrl(),
                t.getGrade(), t.getFollowedRules(), t.getRiskPct(), t.getSource(), t.getStatus(),
                t.getCreatedAt(), t.getUpdatedAt());
    }
}
