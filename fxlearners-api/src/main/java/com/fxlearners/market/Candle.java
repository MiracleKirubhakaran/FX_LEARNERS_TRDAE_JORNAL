package com.fxlearners.market;

/** A single OHLCV bar. {@code time} is epoch seconds (UTC). */
public record Candle(long time, double open, double high, double low, double close, double volume) {
}
