package com.fxlearners.pnl;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import com.fxlearners.trade.Trade;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Forex instruments:
 * P&L = (exit - entry) * quantity(lots) * direction * contractSize.
 *
 * <p>Contract size converts a lot into per-price-unit value so results are realistic:
 * standard pairs 100,000 units/lot; JPY-quoted pairs ~1,000; gold 100 oz/lot;
 * silver 5,000 oz/lot. This mirrors the frontend calculation exactly.
 */
@Component
public class ForexPnlCalculator implements PnlCalculator {

    @Override
    public boolean supports(AssetClass assetClass) {
        return assetClass == AssetClass.FOREX;
    }

    @Override
    public BigDecimal calculate(Trade trade) {
        if (trade.getEntryPrice() == null || trade.getExitPrice() == null || trade.getQuantity() == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal move = trade.getExitPrice().subtract(trade.getEntryPrice());
        BigDecimal sign = trade.getDirection() == Direction.SELL ? BigDecimal.valueOf(-1) : BigDecimal.ONE;
        return move.multiply(trade.getQuantity())
                .multiply(sign)
                .multiply(contractSize(trade.getSymbol()));
    }

    private BigDecimal contractSize(String symbol) {
        String s = symbol == null ? "" : symbol.toUpperCase();
        if (s.contains("XAU")) return BigDecimal.valueOf(100);
        if (s.contains("XAG")) return BigDecimal.valueOf(5000);
        if (s.endsWith("JPY")) return BigDecimal.valueOf(1000);
        return BigDecimal.valueOf(100000);
    }
}
