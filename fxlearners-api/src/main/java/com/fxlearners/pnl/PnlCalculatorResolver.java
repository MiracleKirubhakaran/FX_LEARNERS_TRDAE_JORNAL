package com.fxlearners.pnl;

import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Trade;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/** Picks the {@link PnlCalculator} matching a trade's asset class and rounds the result. */
@Component
public class PnlCalculatorResolver {

    private final List<PnlCalculator> calculators;

    public PnlCalculatorResolver(List<PnlCalculator> calculators) {
        this.calculators = calculators;
    }

    public BigDecimal calculate(Trade trade) {
        AssetClass assetClass = trade.getAssetClass() == null ? AssetClass.GENERIC : trade.getAssetClass();
        BigDecimal result = calculators.stream()
                .filter(c -> c.supports(assetClass))
                .findFirst()
                .map(c -> c.calculate(trade))
                .orElse(BigDecimal.ZERO);
        return result.setScale(2, RoundingMode.HALF_UP);
    }
}
