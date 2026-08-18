package com.fxlearners.market;

import com.fxlearners.config.MarketProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Ships deterministic sample datasets so replay/backtest works with zero external data.
 * Base timeframe is M5 (5-minute); ~1 year of weekday bars per symbol, aggregated up to any
 * higher timeframe on request. Users can upload real M1/M5 CSVs to override or add symbols.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CandleBootstrap {

    private final MarketProperties properties;
    private final CandleProvider candleProvider;

    // symbol, starting price, pip size (drives realistic per-instrument volatility)
    private static final Object[][] SYMBOLS = {
            {"EURUSD", 1.09000, 0.0001},
            {"GBPUSD", 1.27000, 0.0001},
            {"USDJPY", 150.000, 0.01},
            {"AUDUSD", 0.65000, 0.0001},
            {"USDCAD", 1.38000, 0.0001},
            {"XAUUSD", 4000.00, 0.1},
            {"XAGUSD", 48.000, 0.01},
            {"US30", 44000.0, 1.0},
            {"NAS100", 20000.0, 1.0},
    };

    private static final int BAR_SECONDS = 300; // M5
    private static final int BARS_PER_DAY = 288; // 24h / 5m
    private static final int DAYS = 365;

    @EventListener(ApplicationReadyEvent.class)
    public void init() throws IOException {
        Path dir = Path.of(properties.getDirectory());
        Files.createDirectories(dir);
        // Remove legacy single-symbol M1 file from earlier builds.
        Files.deleteIfExists(dir.resolve("EURUSD_M1.csv"));

        for (Object[] s : SYMBOLS) {
            String symbol = (String) s[0];
            if (Files.exists(dir.resolve(symbol + ".csv"))) continue;
            double start = (double) s[1];
            double pip = (double) s[2];
            candleProvider.saveBase(symbol, generate(symbol, start, pip));
            log.info("Generated sample {} dataset (~1y M5)", symbol);
        }
    }

    private List<Candle> generate(String symbol, double startPrice, double pip) {
        Random rnd = new Random(symbol.hashCode()); // deterministic per symbol
        List<Candle> out = new ArrayList<>(DAYS * BARS_PER_DAY);
        long start = ZonedDateTime.of(2025, 8, 18, 0, 0, 0, 0, ZoneOffset.UTC).toEpochSecond();
        double price = startPrice;
        double stepVol = pip * 6;   // ~6 pip drift per bar max
        double wickVol = pip * 3;

        for (int day = 0; day < DAYS; day++) {
            long dayStart = start + (long) day * 86400L;
            int dow = Instant.ofEpochSecond(dayStart).atZone(ZoneOffset.UTC).getDayOfWeek().getValue();
            if (dow == 6 || dow == 7) continue; // skip weekend

            for (int b = 0; b < BARS_PER_DAY; b++) {
                long time = dayStart + (long) b * BAR_SECONDS;
                double open = price;
                double drift = (rnd.nextDouble() - 0.5) * stepVol;
                double close = Math.max(pip, open + drift);
                double wick = rnd.nextDouble() * wickVol;
                double high = Math.max(open, close) + wick;
                double low = Math.max(pip / 10, Math.min(open, close) - wick);
                double volume = 50 + rnd.nextInt(950);
                out.add(new Candle(time, round(open, pip), round(high, pip), round(low, pip), round(close, pip), volume));
                price = close;
            }
        }
        return out;
    }

    /** Round to the instrument's price precision (one decimal finer than a pip). */
    private double round(double v, double pip) {
        double factor = 1.0 / (pip / 10.0);
        return Math.round(v * factor) / factor;
    }
}
