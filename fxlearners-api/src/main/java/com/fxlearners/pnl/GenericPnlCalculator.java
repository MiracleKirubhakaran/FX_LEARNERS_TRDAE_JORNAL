package com.fxlearners.pnl;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import com.fxlearners.trade.Trade;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Generic instruments (indices, stocks, CFDs):
 * P&L = (exit - entry) * quantity * direction.
 */
@Component
public class GenericPnlCalculator implements PnlCalculator {

    @Override
    public boolean supports(AssetClass assetClass) {
        return assetClass == AssetClass.GENERIC;
    }

    @Override
    public BigDecimal calculate(Trade trade) {
        if (trade.getEntryPrice() == null || trade.getExitPrice() == null || trade.getQuantity() == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal move = trade.getExitPrice().subtract(trade.getEntryPrice());
        BigDecimal sign = trade.getDirection() == Direction.SELL ? BigDecimal.valueOf(-1) : BigDecimal.ONE;
        return move.multiply(trade.getQuantity()).multiply(sign);
    }
}
