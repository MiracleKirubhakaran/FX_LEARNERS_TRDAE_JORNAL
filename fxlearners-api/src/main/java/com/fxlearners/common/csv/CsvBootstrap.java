package com.fxlearners.common.csv;

import com.fxlearners.config.CsvProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

/**
 * Ensures the CSV data directory and each data file (with its header row) exist on
 * startup. Idempotent: existing files are left untouched.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CsvBootstrap {

    private final CsvProperties properties;

    @EventListener(ApplicationReadyEvent.class)
    public void initialize() throws IOException {
        Path dir = Path.of(properties.getDirectory());
        Files.createDirectories(dir);
        log.info("CSV data directory: {}", dir.toAbsolutePath());

        ensureFile(dir.resolve(CsvSchema.USERS_FILE), CsvSchema.USERS_HEADERS);
        ensureFile(dir.resolve(CsvSchema.ACCOUNTS_FILE), CsvSchema.ACCOUNTS_HEADERS);
        ensureFile(dir.resolve(CsvSchema.TRADES_FILE), CsvSchema.TRADES_HEADERS);
    }

    private void ensureFile(Path file, String[] headers) throws IOException {
        if (Files.exists(file)) {
            return;
        }
        try (BufferedWriter writer = Files.newBufferedWriter(file, StandardCharsets.UTF_8,
                StandardOpenOption.CREATE_NEW);
             CSVPrinter printer = new CSVPrinter(writer,
                     CSVFormat.DEFAULT.builder().setHeader(headers).build())) {
            printer.flush();
        }
        log.info("Initialized CSV file: {}", file.getFileName());
    }
}
