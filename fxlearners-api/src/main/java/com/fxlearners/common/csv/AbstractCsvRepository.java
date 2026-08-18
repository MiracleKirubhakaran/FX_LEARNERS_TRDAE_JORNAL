package com.fxlearners.common.csv;

import com.fxlearners.config.CsvProperties;

import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Base class for CSV-backed repositories. Provides id-keyed upsert/delete with
 * read-modify-write semantics. Compound operations are {@code synchronized} on the
 * repository (a singleton bean) and delegate atomic file I/O to {@link CsvFileStore},
 * which is the Phase 1 stand-in for database transactions.
 *
 * @param <T> domain type
 */
public abstract class AbstractCsvRepository<T> {

    protected final CsvFileStore store;
    protected final Path path;
    protected final String[] headers;

    protected AbstractCsvRepository(CsvFileStore store, CsvProperties properties, String fileName, String[] headers) {
        this.store = store;
        this.path = Path.of(properties.getDirectory()).resolve(fileName);
        this.headers = headers;
    }

    protected abstract Map<String, String> toRow(T entity);

    protected abstract T fromRow(Map<String, String> row);

    protected abstract String idOf(T entity);

    protected List<T> readAll() {
        return store.readAll(path).stream().map(this::fromRow).toList();
    }

    protected Optional<T> findRawById(String id) {
        return readAll().stream().filter(e -> id.equals(idOf(e))).findFirst();
    }

    /** Insert or replace by id. */
    protected synchronized T upsert(T entity) {
        List<Map<String, String>> rows = store.readAll(path);
        String id = idOf(entity);
        boolean replaced = false;
        for (int i = 0; i < rows.size(); i++) {
            if (id.equals(rows.get(i).get("id"))) {
                rows.set(i, toRow(entity));
                replaced = true;
                break;
            }
        }
        if (!replaced) {
            rows.add(toRow(entity));
        }
        store.writeAll(path, headers, rows);
        return entity;
    }

    protected synchronized void upsertAll(List<T> entities) {
        List<Map<String, String>> rows = store.readAll(path);
        for (T entity : entities) {
            String id = idOf(entity);
            boolean replaced = false;
            for (int i = 0; i < rows.size(); i++) {
                if (id.equals(rows.get(i).get("id"))) {
                    rows.set(i, toRow(entity));
                    replaced = true;
                    break;
                }
            }
            if (!replaced) {
                rows.add(toRow(entity));
            }
        }
        store.writeAll(path, headers, rows);
    }

    protected synchronized boolean deleteById(String id) {
        List<Map<String, String>> rows = store.readAll(path);
        boolean removed = rows.removeIf(r -> id.equals(r.get("id")));
        if (removed) {
            store.writeAll(path, headers, rows);
        }
        return removed;
    }
}
