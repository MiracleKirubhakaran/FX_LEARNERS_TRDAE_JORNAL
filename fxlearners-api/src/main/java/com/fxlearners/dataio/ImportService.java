package com.fxlearners.dataio;

import com.fxlearners.account.AccountRepository;
import com.fxlearners.common.csv.CsvRows;
import com.fxlearners.common.exception.BadRequestException;
import com.fxlearners.pnl.PnlCalculatorResolver;
import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import com.fxlearners.trade.Trade;
import com.fxlearners.trade.TradeRepository;
import com.fxlearners.trade.TradeStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Imports trades from an uploaded CSV into a target account. Rows are validated;
 * P&L is recomputed unless the CSV supplies an explicit value.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ImportService {

    private final TradeRepository tradeRepository;
    private final AccountRepository accountRepository;
    private final PnlCalculatorResolver pnlResolver;

    public int importCsv(String userId, String accountId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("No file uploaded");
        }
        if (accountRepository.findByIdAndUserId(accountId, userId).isEmpty()) {
            throw new BadRequestException("Unknown account: " + accountId);
        }

        List<Trade> trades = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVParser parser = CSVFormat.DEFAULT.builder()
                     .setHeader().setSkipHeaderRecord(true).setIgnoreHeaderCase(true).setTrim(true)
                     .build().parse(reader)) {

            for (CSVRecord record : parser) {
                trades.add(toTrade(userId, accountId, record));
            }
        } catch (IOException e) {
            throw new BadRequestException("Could not read the uploaded CSV file");
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Malformed CSV: " + e.getMessage());
        }

        if (trades.isEmpty()) {
            throw new BadRequestException("The CSV contained no data rows");
        }
        tradeRepository.saveAll(trades);
        log.info("Imported {} trades for user {}", trades.size(), userId);
        return trades.size();
    }

    private Trade toTrade(String userId, String accountId, CSVRecord r) {
        Trade trade = Trade.builder()
                .id(UUID.randomUUID().toString())
                .userId(userId)
                .accountId(accountId)
                .tradeDate(date(get(r, "tradeDate")))
                .symbol(upper(get(r, "symbol")))
                .assetClass(assetClass(get(r, "assetClass")))
                .direction(direction(get(r, "direction")))
                .entryPrice(decimal(get(r, "entryPrice")))
                .exitPrice(decimal(get(r, "exitPrice")))
                .quantity(decimal(get(r, "quantity")))
                .stopLoss(decimal(get(r, "stopLoss")))
                .takeProfit(decimal(get(r, "takeProfit")))
                .strategy(get(r, "strategy"))
                .notes(get(r, "notes"))
                .emotion(get(r, "emotion"))
                .mood(intOrNull(get(r, "mood")))
                .screenshotUrl(get(r, "screenshotUrl"))
                .grade(get(r, "grade"))
                .followedRules(CsvRows.toBooleanOrNull(get(r, "followedRules")))
                .riskPct(CsvRows.toDoubleOrNull(get(r, "riskPct")))
                .source(get(r, "source") == null || get(r, "source").isBlank() ? "MANUAL" : get(r, "source"))
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        trade.setStatus(trade.getExitPrice() == null ? TradeStatus.OPEN : TradeStatus.CLOSED);

        BigDecimal providedPnl = decimal(get(r, "pnl"));
        if (providedPnl != null) {
            trade.setPnl(providedPnl);
            trade.setPnlManual(true);
        } else {
            trade.setPnl(pnlResolver.calculate(trade));
        }
        return trade;
    }

    private String get(CSVRecord r, String name) {
        return r.isMapped(name) ? r.get(name) : null;
    }

    private String upper(String v) {
        return v == null ? null : v.trim().toUpperCase();
    }

    private LocalDate date(String v) {
        return (v == null || v.isBlank()) ? LocalDate.now() : LocalDate.parse(v.trim());
    }

    private BigDecimal decimal(String v) {
        return (v == null || v.isBlank()) ? null : new BigDecimal(v.trim());
    }

    private Integer intOrNull(String v) {
        try {
            return (v == null || v.isBlank()) ? null : Integer.valueOf(v.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private AssetClass assetClass(String v) {
        try {
            return (v == null || v.isBlank()) ? AssetClass.GENERIC : AssetClass.valueOf(v.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return AssetClass.GENERIC;
        }
    }

    private Direction direction(String v) {
        try {
            return (v == null || v.isBlank()) ? Direction.BUY : Direction.valueOf(v.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Direction.BUY;
        }
    }
}
