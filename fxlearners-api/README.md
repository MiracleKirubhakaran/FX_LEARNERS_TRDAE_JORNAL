# FX Learners — API (`fxlearners-api`)

Backend for the FX Learners trading journal. Java 21 · Spring Boot 3.3 · Maven.

## Phase 1 storage
Data lives in local CSV files under the directory set by `app.csv.directory` (default `./data`).
On first startup the app creates `users.csv`, `accounts.csv`, and `trades.csv` with headers.
Repositories sit behind interfaces so Phase 2 can swap in MySQL/JPA with no service changes.

## Run
```bash
mvn spring-boot:run
```
Then smoke-test:
```bash
curl http://localhost:8080/api/health
```
Expected: `{"success":true,"data":{"status":"UP",...},"timestamp":"..."}`

## Architecture (target)
```
Controller  ->  Service  ->  Repository (interface)  ->  CsvRepository (Phase 1)
                                                      ->  JpaRepository  (Phase 2)
```
- `common/csv`   — CSV schema, thread-safe file store (read/write locks, atomic writes), startup bootstrap
- `common/response` — `ApiResponse<T>` envelope
- `common/exception` — typed exceptions + `@RestControllerAdvice` handler
- `config`       — CSV properties, security (JWT wired in M2), CORS

## Milestones
- **M1 (done)** — skeleton: build, config, CSV infra, error handling, health endpoint
- M2 — Auth (users.csv, BCrypt, JWT)
- M3 — Accounts CRUD
- M4 — Trades CRUD + search + P&L strategy engine
- M5 — Analytics
- M6 — CSV import + CSV/Excel/XML export
