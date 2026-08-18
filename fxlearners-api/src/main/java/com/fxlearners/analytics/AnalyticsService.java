package com.fxlearners.analytics;

import com.fxlearners.analytics.dto.AnalyticsSummary;
import com.fxlearners.analytics.dto.MonthlyPerformance;
import com.fxlearners.trade.Trade;
import com.fxlearners.trade.TradeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Computes dashboard analytics from a user's trades. */
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final DateTimeFormatter MONTH = DateTimeFormatter.ofPattern("yyyy-MM");

    private final TradeRepository tradeRepository;

    public AnalyticsSummary summary(String userId, String accountId) {
        List<Trade> trades = tradeRepository.findByUserId(userId).stream()
                .filter(t -> accountId == null || accountId.isBlank() || accountId.equals(t.getAccountId()))
                .filter(t -> t.getPnl() != null)
                .toList();

        int total = trades.size();
        BigDecimal totalProfit = BigDecimal.ZERO;
        BigDecimal totalLoss = BigDecimal.ZERO;
        BigDecimal net = BigDecimal.ZERO;
        BigDecimal best = null;
        BigDecimal worst = null;
        int wins = 0;
        int losses = 0;

        for (Trade t : trades) {
            BigDecimal pnl = t.getPnl();
            net = net.add(pnl);
            if (pnl.signum() > 0) {
                wins++;
                totalProfit = totalProfit.add(pnl);
            } else if (pnl.signum() < 0) {
                losses++;
                totalLoss = totalLoss.add(pnl.abs());
            }
            if (best == null || pnl.compareTo(best) > 0) best = pnl;
            if (worst == null || pnl.compareTo(worst) < 0) worst = pnl;
        }

        double winRate = total == 0 ? 0 : round1((wins * 100.0) / total);
        Double profitFactor = totalLoss.signum() == 0
                ? (totalProfit.signum() > 0 ? null : 0.0)   // null = infinite (no losing trades)
                : round2(totalProfit.doubleValue() / totalLoss.doubleValue());

        return new AnalyticsSummary(
                total, wins, losses, winRate,
                scale(totalProfit), scale(totalLoss), scale(net),
                scale(best == null ? BigDecimal.ZERO : best),
                scale(worst == null ? BigDecimal.ZERO : worst),
                profitFactor,
                scale(wins == 0 ? BigDecimal.ZERO : totalProfit.divide(BigDecimal.valueOf(wins), 2, RoundingMode.HALF_UP)),
                scale(losses == 0 ? BigDecimal.ZERO : totalLoss.divide(BigDecimal.valueOf(losses), 2, RoundingMode.HALF_UP)),
                monthly(trades));
    }

    private List<MonthlyPerformance> monthly(List<Trade> trades) {
        Map<String, BigDecimal> net = new TreeMap<>();
        Map<String, Integer> count = new TreeMap<>();
        for (Trade t : trades) {
            if (t.getTradeDate() == null) continue;
            String key = t.getTradeDate().format(MONTH);
            net.merge(key, t.getPnl(), BigDecimal::add);
            count.merge(key, 1, Integer::sum);
        }
        return net.entrySet().stream()
                .map(e -> new MonthlyPerformance(e.getKey(), scale(e.getValue()), count.get(e.getKey())))
                .sorted(Comparator.comparing(MonthlyPerformance::month))
                .toList();
    }

    private BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
