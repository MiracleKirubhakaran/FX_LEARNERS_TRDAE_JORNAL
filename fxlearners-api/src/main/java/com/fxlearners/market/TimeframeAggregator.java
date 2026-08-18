package com.fxlearners.market;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;

/** Aggregates a base M1 candle series into any higher timeframe. */
public final class TimeframeAggregator {

    private TimeframeAggregator() {
    }

    public static List<Candle> aggregate(List<Candle> base, Timeframe tf) {
        if (tf == Timeframe.M1 || base.isEmpty()) {
            return base;
        }
        List<Candle> out = new ArrayList<>();
        long currentBucket = Long.MIN_VALUE;
        double open = 0, high = 0, low = 0, close = 0, volume = 0;
        long bucketTime = 0;

        for (Candle c : base) {
            long bucket = bucketKey(c.time(), tf);
            if (bucket != currentBucket) {
                if (currentBucket != Long.MIN_VALUE) {
                    out.add(new Candle(bucketTime, open, high, low, close, volume));
                }
                currentBucket = bucket;
                bucketTime = bucketStart(c.time(), tf);
                open = c.open();
                high = c.high();
                low = c.low();
                close = c.close();
                volume = c.volume();
            } else {
                high = Math.max(high, c.high());
                low = Math.min(low, c.low());
                close = c.close();
                volume += c.volume();
            }
        }
        if (currentBucket != Long.MIN_VALUE) {
            out.add(new Candle(bucketTime, open, high, low, close, volume));
        }
        return out;
    }

    private static long bucketKey(long epochSeconds, Timeframe tf) {
        if (tf.isCalendarMonth()) {
            ZonedDateTime z = Instant.ofEpochSecond(epochSeconds).atZone(ZoneOffset.UTC);
            return z.getYear() * 12L + (z.getMonthValue() - 1);
        }
        return epochSeconds / tf.seconds();
    }

    private static long bucketStart(long epochSeconds, Timeframe tf) {
        if (tf.isCalendarMonth()) {
            ZonedDateTime z = Instant.ofEpochSecond(epochSeconds).atZone(ZoneOffset.UTC);
            return z.withDayOfMonth(1).toLocalDate().atStartOfDay(ZoneOffset.UTC).toEpochSecond();
        }
        return (epochSeconds / tf.seconds()) * tf.seconds();
    }
}
