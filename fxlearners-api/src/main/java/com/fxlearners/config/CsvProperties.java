package com.fxlearners.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration for the Phase 1 CSV storage layer.
 * Bound from the {@code app.csv.*} namespace in application.yml.
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.csv")
public class CsvProperties {

    /** Directory where users.csv, accounts.csv and trades.csv live. */
    private String directory = "./data";
}
