package com.fxlearners.trade;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** A single journaled trade. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Trade {
    private String id;
    private String userId;
    private String accountId;
    private LocalDate tradeDate;
    private String symbol;
    private AssetClass assetClass;
    private Direction direction;
    private BigDecimal entryPrice;
    private BigDecimal exitPrice;
    private BigDecimal quantity;
    private BigDecimal stopLoss;
    private BigDecimal takeProfit;
    private BigDecimal pnl;
    private boolean pnlManual;
    private String strategy;
    private String notes;
    private String emotion;
    private Integer mood;
    private String screenshotUrl;
    private String grade;
    private Boolean followedRules;
    private Double riskPct;
    private String source; // MANUAL | REPLAY | BACKTEST | MT5
    private TradeStatus status;
    private Instant createdAt;
    private Instant updatedAt;
}
