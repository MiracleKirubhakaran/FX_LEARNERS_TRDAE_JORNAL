package com.fxlearners.pnl;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Trade;

import java.math.BigDecimal;

/**
 * Strategy for computing realized P&L. Adding a new asset class means adding a new
 * implementation — no existing code changes (Open/Closed Principle).
 */
public interface PnlCalculator {

    boolean supports(AssetClass assetClass);

    BigDecimal calculate(Trade trade);
}
