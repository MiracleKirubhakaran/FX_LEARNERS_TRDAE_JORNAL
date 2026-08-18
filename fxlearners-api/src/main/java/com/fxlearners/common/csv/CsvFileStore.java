package com.fxlearners.common.csv;

import com.fxlearners.common.exception.CsvStorageException;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVPrinter;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * Thread-safe, low-level CSV reader/writer shared by all repositories.
 *
 * <p>Design notes:
 * <ul>
 *   <li>Per-file {@link ReentrantReadWriteLock} — concurrent reads, exclusive writes.
 *       This is the Phase 1 substitute for DB transactions.</li>
 *   <li>Full-file rewrites go through a temp file + atomic move, so a crash mid-write
 *       never leaves a half-written data file.</li>
 *   <li>Values are read/written as {@code Map<column, value>} keyed by header; the
 *       repository layer owns domain mapping. Quoting/escaping is delegated to
 *       Apache Commons CSV.</li>
 * </ul>
 */
@Slf4j
@Component
public class CsvFileStore {

    private static final CSVFormat READ_FORMAT = CSVFormat.DEFAULT.builder()
            .setHeader()
            .setSkipHeaderRecord(true)
            .build();

    private final ConcurrentMap<String, ReentrantReadWriteLock> locks = new ConcurrentHashMap<>();

    private ReentrantReadWriteLock lockFor(Path path) {
        return locks.computeIfAbsent(path.toAbsolutePath().toString(), k -> new ReentrantReadWriteLock());
    }

    /**
     * Read every data row as an ordered map keyed by column header.
     * Returns an empty list if the file has only a header (or does not exist).
     */
    public List<Map<String, String>> readAll(Path path) {
        ReentrantReadWriteLock.ReadLock lock = lockFor(path).readLock();
        lock.lock();
        try {
            if (Files.notExists(path)) {
                return new ArrayList<>();
            }
            try (BufferedReader reader = Files.newBufferedReader(path, StandardCharsets.UTF_8);
                 CSVParser parser = READ_FORMAT.parse(reader)) {

                List<Map<String, String>> rows = new ArrayList<>();
                for (CSVRecord record : parser) {
                    rows.add(new LinkedHashMap<>(record.toMap()));
                }
                return rows;
            }
        } catch (IOException e) {
            throw new CsvStorageException("Failed to read CSV file: " + path, e);
        } finally {
            lock.unlock();
        }
    }

    /**
     * Rewrite the whole file with the given rows. Writes are atomic: a temp file is
     * fully written then moved into place. Missing columns in a row are written as blank.
     */
    public void writeAll(Path path, String[] headers, List<Map<String, String>> rows) {
        ReentrantReadWriteLock.WriteLock lock = lockFor(path).writeLock();
        lock.lock();
        Path temp = path.resolveSibling(path.getFileName() + ".tmp");
        try (BufferedWriter writer = Files.newBufferedWriter(temp, StandardCharsets.UTF_8,
                StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
             CSVPrinter printer = new CSVPrinter(writer,
                     CSVFormat.DEFAULT.builder().setHeader(headers).build())) {

            for (Map<String, String> row : rows) {
                printer.printRecord(toRecord(headers, row));
            }
            printer.flush();
            writer.close();
            atomicReplace(temp, path);
        } catch (IOException e) {
            throw new CsvStorageException("Failed to write CSV file: " + path, e);
        } finally {
            cleanup(temp);
            lock.unlock();
        }
    }

    /** Append a single row without touching existing content (header already present). */
    public void append(Path path, String[] headers, Map<String, String> row) {
        ReentrantReadWriteLock.WriteLock lock = lockFor(path).writeLock();
        lock.lock();
        try (BufferedWriter writer = Files.newBufferedWriter(path, StandardCharsets.UTF_8,
                StandardOpenOption.CREATE, StandardOpenOption.APPEND);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {

            printer.printRecord(toRecord(headers, row));
        } catch (IOException e) {
            throw new CsvStorageException("Failed to append to CSV file: " + path, e);
        } finally {
            lock.unlock();
        }
    }

    private Object[] toRecord(String[] headers, Map<String, String> row) {
        return Arrays.stream(headers)
                .map(h -> row.getOrDefault(h, ""))
                .toArray();
    }

    private void atomicReplace(Path temp, Path target) throws IOException {
        try {
            Files.move(temp, target,
                    StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException atomicUnsupported) {
            // Some filesystems don't support ATOMIC_MOVE; fall back to a plain replace.
            Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING);
        }
    }

    private void cleanup(Path temp) {
        try {
            Files.deleteIfExists(temp);
        } catch (IOException e) {
            log.warn("Could not delete temp file {}", temp, e);
        }
    }
}
