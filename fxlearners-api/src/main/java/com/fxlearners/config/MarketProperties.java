package com.fxlearners.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Binds {@code app.candles.*} — where base (1-minute) candle datasets are stored. */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.candles")
public class MarketProperties {

    /** Directory holding per-symbol base M1 CSV files ({SYMBOL}_M1.csv). */
    private String directory = "./data/candles";
}
