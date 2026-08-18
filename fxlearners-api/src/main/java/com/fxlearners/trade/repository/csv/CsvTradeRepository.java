package com.fxlearners.trade.repository.csv;

import com.fxlearners.common.csv.AbstractCsvRepository;
import com.fxlearners.common.csv.CsvFileStore;
import com.fxlearners.common.csv.CsvRows;
import com.fxlearners.common.csv.CsvSchema;
import com.fxlearners.config.CsvProperties;
import com.fxlearners.trade.AssetClass;
import com.fxlearners.trade.Direction;
import com.fxlearners.trade.Trade;
import com.fxlearners.trade.TradeRepository;
import com.fxlearners.trade.TradeStatus;
import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** CSV-backed {@link TradeRepository} persisting to trades.csv. */
@Repository
public class CsvTradeRepository extends AbstractCsvRepository<Trade> implements TradeRepository {

    public CsvTradeRepository(CsvFileStore store, CsvProperties properties) {
        super(store, properties, CsvSchema.TRADES_FILE, CsvSchema.TRADES_HEADERS);
    }

    @Override
    public Trade save(Trade trade) {
        return upsert(trade);
    }

    @Override
    public void saveAll(List<Trade> trades) {
        upsertAll(trades);
    }

    @Override
    public List<Trade> findByUserId(String userId) {
        return readAll().stream().filter(t -> userId.equals(t.getUserId())).toList();
    }

    @Override
    public Optional<Trade> findByIdAndUserId(String id, String userId) {
        return readAll().stream()
                .filter(t -> id.equals(t.getId()) && userId.equals(t.getUserId()))
                .findFirst();
    }

    @Override
    public synchronized boolean deleteByIdAndUserId(String id, String userId) {
        return findByIdAndUserId(id, userId).isPresent() && deleteById(id);
    }

    @Override
    protected Map<String, String> toRow(Trade t) {
        Map<String, String> row = new LinkedHashMap<>();
        row.put("id", CsvRows.str(t.getId()));
        row.put("userId", CsvRows.str(t.getUserId()));
        row.put("accountId", CsvRows.str(t.getAccountId()));
        row.put("tradeDate", CsvRows.fromDate(t.getTradeDate()));
        row.put("symbol", CsvRows.str(t.getSymbol()));
        row.put("assetClass", t.getAssetClass() == null ? "" : t.getAssetClass().name());
        row.put("direction", t.getDirection() == null ? "" : t.getDirection().name());
        row.put("entryPrice", CsvRows.fromDecimal(t.getEntryPrice()));
        row.put("exitPrice", CsvRows.fromDecimal(t.getExitPrice()));
        row.put("quantity", CsvRows.fromDecimal(t.getQuantity()));
        row.put("stopLoss", CsvRows.fromDecimal(t.getStopLoss()));
        row.put("takeProfit", CsvRows.fromDecimal(t.getTakeProfit()));
        row.put("pnl", CsvRows.fromDecimal(t.getPnl()));
        row.put("pnlManual", Boolean.toString(t.isPnlManual()));
        row.put("strategy", CsvRows.str(t.getStrategy()));
        row.put("notes", CsvRows.str(t.getNotes()));
        row.put("emotion", CsvRows.str(t.getEmotion()));
        row.put("mood", CsvRows.fromInt(t.getMood()));
        row.put("screenshotUrl", CsvRows.str(t.getScreenshotUrl()));
        row.put("grade", CsvRows.str(t.getGrade()));
        row.put("followedRules", CsvRows.fromBoolean(t.getFollowedRules()));
        row.put("riskPct", CsvRows.fromDouble(t.getRiskPct()));
        row.put("source", CsvRows.str(t.getSource()));
        row.put("status", t.getStatus() == null ? "" : t.getStatus().name());
        row.put("createdAt", CsvRows.fromInstant(t.getCreatedAt()));
        row.put("updatedAt", CsvRows.fromInstant(t.getUpdatedAt()));
        return row;
    }

    @Override
    protected Trade fromRow(Map<String, String> row) {
        return Trade.builder()
                .id(row.get("id"))
                .userId(row.get("userId"))
                .accountId(row.get("accountId"))
                .tradeDate(CsvRows.toDate(row.get("tradeDate")))
                .symbol(row.get("symbol"))
                .assetClass(CsvRows.isBlank(row.get("assetClass"))
                        ? AssetClass.GENERIC : AssetClass.valueOf(row.get("assetClass")))
                .direction(CsvRows.isBlank(row.get("direction"))
                        ? Direction.BUY : Direction.valueOf(row.get("direction")))
                .entryPrice(CsvRows.toDecimal(row.get("entryPrice")))
                .exitPrice(CsvRows.toDecimal(row.get("exitPrice")))
                .quantity(CsvRows.toDecimal(row.get("quantity")))
                .stopLoss(CsvRows.toDecimal(row.get("stopLoss")))
                .takeProfit(CsvRows.toDecimal(row.get("takeProfit")))
                .pnl(CsvRows.toDecimal(row.get("pnl")))
                .pnlManual(CsvRows.toBool(row.get("pnlManual")))
                .strategy(row.get("strategy"))
                .notes(row.get("notes"))
                .emotion(row.get("emotion"))
                .mood(CsvRows.toInt(row.get("mood")))
                .screenshotUrl(row.get("screenshotUrl"))
                .grade(row.get("grade"))
                .followedRules(CsvRows.toBooleanOrNull(row.get("followedRules")))
                .riskPct(CsvRows.toDoubleOrNull(row.get("riskPct")))
                .source(CsvRows.isBlank(row.get("source")) ? "MANUAL" : row.get("source"))
                .status(CsvRows.isBlank(row.get("status"))
                        ? TradeStatus.CLOSED : TradeStatus.valueOf(row.get("status")))
                .createdAt(CsvRows.toInstant(row.get("createdAt")))
                .updatedAt(CsvRows.toInstant(row.get("updatedAt")))
                .build();
    }

    @Override
    protected String idOf(Trade t) {
        return t.getId();
    }
}
