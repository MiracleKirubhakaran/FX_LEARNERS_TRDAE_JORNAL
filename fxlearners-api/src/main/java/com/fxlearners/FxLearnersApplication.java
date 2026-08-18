package com.fxlearners;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * FX Learners - Trading Journal API entry point.
 *
 * <p>Phase 1 persists data to local CSV files behind repository interfaces,
 * enabling a drop-in MySQL/JPA implementation in Phase 2 with no service changes.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class FxLearnersApplication {

    public static void main(String[] args) {
        SpringApplication.run(FxLearnersApplication.class, args);
    }
}
