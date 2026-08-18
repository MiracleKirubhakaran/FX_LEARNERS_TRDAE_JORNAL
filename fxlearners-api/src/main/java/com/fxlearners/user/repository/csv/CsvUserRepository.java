package com.fxlearners.user.repository.csv;

import com.fxlearners.common.csv.AbstractCsvRepository;
import com.fxlearners.common.csv.CsvFileStore;
import com.fxlearners.common.csv.CsvRows;
import com.fxlearners.common.csv.CsvSchema;
import com.fxlearners.config.CsvProperties;
import com.fxlearners.user.User;
import com.fxlearners.user.UserRepository;
import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/** CSV-backed {@link UserRepository} persisting to users.csv. */
@Repository
public class CsvUserRepository extends AbstractCsvRepository<User> implements UserRepository {

    public CsvUserRepository(CsvFileStore store, CsvProperties properties) {
        super(store, properties, CsvSchema.USERS_FILE, CsvSchema.USERS_HEADERS);
    }

    @Override
    public User save(User user) {
        return upsert(user);
    }

    @Override
    public Optional<User> findById(String id) {
        return findRawById(id);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return readAll().stream()
                .filter(u -> u.getEmail() != null && u.getEmail().equalsIgnoreCase(email))
                .findFirst();
    }

    @Override
    public boolean existsByEmail(String email) {
        return findByEmail(email).isPresent();
    }

    @Override
    protected Map<String, String> toRow(User u) {
        Map<String, String> row = new LinkedHashMap<>();
        row.put("id", CsvRows.str(u.getId()));
        row.put("name", CsvRows.str(u.getName()));
        row.put("email", CsvRows.str(u.getEmail()));
        row.put("passwordHash", CsvRows.str(u.getPasswordHash()));
        row.put("createdAt", CsvRows.fromInstant(u.getCreatedAt()));
        return row;
    }

    @Override
    protected User fromRow(Map<String, String> row) {
        return User.builder()
                .id(row.get("id"))
                .name(row.get("name"))
                .email(row.get("email"))
                .passwordHash(row.get("passwordHash"))
                .createdAt(CsvRows.toInstant(row.get("createdAt")))
                .build();
    }

    @Override
    protected String idOf(User u) {
        return u.getId();
    }
}
