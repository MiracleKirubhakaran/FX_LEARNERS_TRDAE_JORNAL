package com.fxlearners.account.repository.csv;

import com.fxlearners.account.Account;
import com.fxlearners.account.AccountRepository;
import com.fxlearners.account.AccountType;
import com.fxlearners.common.csv.AbstractCsvRepository;
import com.fxlearners.common.csv.CsvFileStore;
import com.fxlearners.common.csv.CsvRows;
import com.fxlearners.common.csv.CsvSchema;
import com.fxlearners.config.CsvProperties;
import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** CSV-backed {@link AccountRepository} persisting to accounts.csv. */
@Repository
public class CsvAccountRepository extends AbstractCsvRepository<Account> implements AccountRepository {

    public CsvAccountRepository(CsvFileStore store, CsvProperties properties) {
        super(store, properties, CsvSchema.ACCOUNTS_FILE, CsvSchema.ACCOUNTS_HEADERS);
    }

    @Override
    public Account save(Account account) {
        return upsert(account);
    }

    @Override
    public List<Account> findByUserId(String userId) {
        return readAll().stream().filter(a -> userId.equals(a.getUserId())).toList();
    }

    @Override
    public Optional<Account> findByIdAndUserId(String id, String userId) {
        return readAll().stream()
                .filter(a -> id.equals(a.getId()) && userId.equals(a.getUserId()))
                .findFirst();
    }

    @Override
    public synchronized boolean deleteByIdAndUserId(String id, String userId) {
        return findByIdAndUserId(id, userId).isPresent() && deleteById(id);
    }

    @Override
    public boolean existsByUserIdAndAccountName(String userId, String accountName) {
        return readAll().stream().anyMatch(a ->
                userId.equals(a.getUserId())
                        && a.getAccountName() != null
                        && a.getAccountName().equalsIgnoreCase(accountName));
    }

    @Override
    protected Map<String, String> toRow(Account a) {
        Map<String, String> row = new LinkedHashMap<>();
        row.put("id", CsvRows.str(a.getId()));
        row.put("userId", CsvRows.str(a.getUserId()));
        row.put("accountName", CsvRows.str(a.getAccountName()));
        row.put("accountType", a.getAccountType() == null ? "" : a.getAccountType().name());
        row.put("propFirmName", CsvRows.str(a.getPropFirmName()));
        row.put("broker", CsvRows.str(a.getBroker()));
        row.put("baseCurrency", CsvRows.str(a.getBaseCurrency()));
        row.put("accountSize", CsvRows.fromDecimal(a.getAccountSize()));
        row.put("createdAt", CsvRows.fromInstant(a.getCreatedAt()));
        return row;
    }

    @Override
    protected Account fromRow(Map<String, String> row) {
        return Account.builder()
                .id(row.get("id"))
                .userId(row.get("userId"))
                .accountName(row.get("accountName"))
                .accountType(CsvRows.isBlank(row.get("accountType"))
                        ? AccountType.PERSONAL : AccountType.valueOf(row.get("accountType")))
                .propFirmName(row.get("propFirmName"))
                .broker(row.get("broker"))
                .baseCurrency(row.get("baseCurrency"))
                .accountSize(CsvRows.toDecimal(row.get("accountSize")))
                .createdAt(CsvRows.toInstant(row.get("createdAt")))
                .build();
    }

    @Override
    protected String idOf(Account a) {
        return a.getId();
    }
}
