package com.fxlearners.market;

import com.fxlearners.common.exception.BadRequestException;
import com.fxlearners.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/market")
@RequiredArgsConstructor
public class MarketDataController {

    private final CandleProvider candleProvider;

    @GetMapping("/symbols")
    public ApiResponse<List<String>> symbols() {
        return ApiResponse.ok(candleProvider.listSymbols());
    }

    @GetMapping("/candles")
    public ApiResponse<List<Candle>> candles(
            @RequestParam String symbol,
            @RequestParam(defaultValue = "H1") String timeframe,
            @RequestParam(defaultValue = "0") int limit) {
        Timeframe tf;
        try {
            tf = Timeframe.from(timeframe);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException(e.getMessage());
        }
        return ApiResponse.ok(candleProvider.getCandles(symbol, tf, limit));
    }

    /** Upload a base M1 CSV (columns: time, open, high, low, close, [volume]). */
    @PostMapping("/candles")
    public ApiResponse<Map<String, Object>> upload(
            @RequestParam String symbol,
            @RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("No file uploaded");
        }
        List<Candle> candles = new ArrayList<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVParser parser = CSVFormat.DEFAULT.builder()
                     .setHeader().setSkipHeaderRecord(true).setIgnoreHeaderCase(true).setTrim(true).build().parse(r)) {

            for (CSVRecord rec : parser) {
                candles.add(new Candle(
                        parseTime(rec.get("time")),
                        Double.parseDouble(rec.get("open")),
                        Double.parseDouble(rec.get("high")),
                        Double.parseDouble(rec.get("low")),
                        Double.parseDouble(rec.get("close")),
                        rec.isMapped("volume") && !rec.get("volume").isBlank() ? Double.parseDouble(rec.get("volume")) : 0));
            }
        } catch (IOException e) {
            throw new BadRequestException("Could not read the uploaded CSV");
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Malformed candle CSV: expected columns time, open, high, low, close, volume");
        }
        if (candles.isEmpty()) {
            throw new BadRequestException("No candle rows found");
        }
        candleProvider.saveBase(symbol, candles);
        return ApiResponse.ok(Map.of("symbol", symbol.toUpperCase(), "bars", candles.size()), "Candles imported");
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
