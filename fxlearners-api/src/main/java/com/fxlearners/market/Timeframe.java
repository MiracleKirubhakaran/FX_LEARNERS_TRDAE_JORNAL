package com.fxlearners.market;

/**
 * Supported chart timeframes. All are derived by aggregating the base M1 series.
 * {@code MN} (monthly) is handled specially by calendar month; the rest are fixed-second buckets.
 */
public enum Timeframe {
    M1(60),
    M5(300),
    M15(900),
    M30(1800),
    H1(3600),
    H4(14400),
    D1(86400),
    W1(604800),
    MN(0); // 0 => calendar-month grouping

    private final long seconds;

    Timeframe(long seconds) {
        this.seconds = seconds;
    }

    public long seconds() {
        return seconds;
    }

    public boolean isCalendarMonth() {
        return this == MN;
    }

    public static Timeframe from(String value) {
        for (Timeframe t : values()) {
            if (t.name().equalsIgnoreCase(value)) return t;
        }
        throw new IllegalArgumentException("Unsupported timeframe: " + value);
    }
}
