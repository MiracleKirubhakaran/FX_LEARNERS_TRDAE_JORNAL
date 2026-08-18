package com.fxlearners.market;

import java.util.List;

/**
 * Source of historical candles. Phase-1 implementation reads local M1 CSV files and
 * aggregates on demand; a paid-API implementation can be added behind this interface later.
 */
public interface CandleProvider {

    List<String> listSymbols();

    /** Candles for a symbol/timeframe, most-recent {@code limit} bars (0 = all). */
    List<Candle> getCandles(String symbol, Timeframe timeframe, int limit);

    /** Replace the base M1 dataset for a symbol. */
    void saveBase(String symbol, List<Candle> m1Candles);
}
