package com.fxlearners.export;

import com.fxlearners.trade.dto.TradeResponse;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Canonical column order shared by every exporter and the CSV importer. */
public final class TradeCsvColumns {

    private TradeCsvColumns() {
    }

    public static final String[] COLUMNS = {
            "tradeDate", "accountId", "symbol", "assetClass", "direction",
            "entryPrice", "exitPrice", "quantity", "stopLoss", "takeProfit",
            "pnl", "status", "strategy", "notes", "emotion", "mood", "screenshotUrl",
            "grade", "followedRules", "riskPct", "source"
    };

    public static List<String> toCells(TradeResponse t) {
        List<String> cells = new ArrayList<>(COLUMNS.length);
        cells.add(str(t.tradeDate()));
        cells.add(str(t.accountId()));
        cells.add(str(t.symbol()));
        cells.add(str(t.assetClass()));
        cells.add(str(t.direction()));
        cells.add(num(t.entryPrice()));
        cells.add(num(t.exitPrice()));
        cells.add(num(t.quantity()));
        cells.add(num(t.stopLoss()));
        cells.add(num(t.takeProfit()));
        cells.add(num(t.pnl()));
        cells.add(str(t.status()));
        cells.add(str(t.strategy()));
        cells.add(str(t.notes()));
        cells.add(str(t.emotion()));
        cells.add(str(t.mood()));
        cells.add(str(t.screenshotUrl()));
        cells.add(str(t.grade()));
        cells.add(str(t.followedRules()));
        cells.add(str(t.riskPct()));
        cells.add(str(t.source()));
        return cells;
    }

    private static String str(Object value) {
        return value == null ? "" : value.toString();
    }

    private static String num(BigDecimal value) {
        return value == null ? "" : value.toPlainString();
    }
}
