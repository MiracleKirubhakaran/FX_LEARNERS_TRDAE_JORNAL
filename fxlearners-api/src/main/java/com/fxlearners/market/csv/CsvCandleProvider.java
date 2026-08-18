package com.fxlearners.market.csv;

import com.fxlearners.common.exception.CsvStorageException;
import com.fxlearners.config.MarketProperties;
import com.fxlearners.market.Candle;
import com.fxlearners.market.CandleProvider;
import com.fxlearners.market.Timeframe;
import com.fxlearners.market.TimeframeAggregator;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVPrinter;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * File-backed {@link CandleProvider}: one {SYMBOL}.csv base series per symbol, aggregated on read.
 * Parsed base series are cached in memory so aggregation is cheap on repeated requests.
 */
@Component
public class CsvCandleProvider implements CandleProvider {

    private static final String[] HEADERS = {"time", "open", "high", "low", "close", "volume"};

    private final Path dir;
    private final ConcurrentMap<String, List<Candle>> cache = new ConcurrentHashMap<>();

    public CsvCandleProvider(MarketProperties properties) {
        this.dir = Path.of(properties.getDirectory());
    }

    private Path baseFile(String symbol) {
        return dir.resolve(symbol.toUpperCase() + ".csv");
    }

    @Override
    public List<String> listSymbols() {
        if (Files.notExists(dir)) return List.of();
        try (var stream = Files.list(dir)) {
            return stream
                    .map(p -> p.getFileName().toString())
                    .filter(n -> n.endsWith(".csv"))
                    .map(n -> n.substring(0, n.length() - 4))
                    .sorted()
                    .toList();
        } catch (IOException e) {
            throw new CsvStorageException("Failed to list candle datasets", e);
        }
    }

    @Override
    public List<Candle> getCandles(String symbol, Timeframe timeframe, int limit) {
        List<Candle> base = readBase(symbol);
        List<Candle> agg = TimeframeAggregator.aggregate(base, timeframe);
        if (limit > 0 && agg.size() > limit) {
            return new ArrayList<>(agg.subList(agg.size() - limit, agg.size()));
        }
        return agg;
    }

    @Override
    public void saveBase(String symbol, List<Candle> candles) {
        try {
            Files.createDirectories(dir);
            try (BufferedWriter w = Files.newBufferedWriter(baseFile(symbol), StandardCharsets.UTF_8);
                 CSVPrinter p = new CSVPrinter(w, CSVFormat.DEFAULT.builder().setHeader(HEADERS).build())) {
                for (Candle c : candles) {
                    p.printRecord(c.time(), c.open(), c.high(), c.low(), c.close(), c.volume());
                }
            }
            cache.put(symbol.toUpperCase(), List.copyOf(candles));
        } catch (IOException e) {
            throw new CsvStorageException("Failed to save candles for " + symbol, e);
        }
    }

    private List<Candle> readBase(String symbol) {
        return cache.computeIfAbsent(symbol.toUpperCase(), this::parse);
    }

    private List<Candle> parse(String symbol) {
        Path file = baseFile(symbol);
        if (Files.notExists(file)) return List.of();
        try (BufferedReader r = Files.newBufferedReader(file, StandardCharsets.UTF_8);
             CSVParser parser = CSVFormat.DEFAULT.builder()
                     .setHeader().setSkipHeaderRecord(true).setTrim(true).build().parse(r)) {

            List<Candle> out = new ArrayList<>();
            for (CSVRecord rec : parser) {
                out.add(new Candle(
                        parseTime(rec.get("time")),
                        Double.parseDouble(rec.get("open")),
                        Double.parseDouble(rec.get("high")),
                        Double.parseDouble(rec.get("low")),
                        Double.parseDouble(rec.get("close")),
                        rec.isMapped("volume") && !rec.get("volume").isBlank() ? Double.parseDouble(rec.get("volume")) : 0));
            }
            out.sort((a, b) -> Long.compare(a.time(), b.time()));
            return out;
        } catch (IOException | IllegalArgumentException e) {
            throw new CsvStorageException("Failed to read candles for " + symbol, e);
        }
    }

    private long parseTime(String value) {
        String v = value.trim();
        if (v.contains("-") || v.contains("T") || v.contains(":")) {
            return Instant.parse(v.length() == 10 ? v + "T00:00:00Z" : (v.endsWith("Z") ? v : v + "Z")).getEpochSecond();
        }
        long n = Long.parseLong(v);
        return n > 100_000_000_000L ? n / 1000 : n;
    }
}
