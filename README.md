# FX Learners — Full-Stack Trading Journal

A modern, TradeZella-inspired **trading journal & backtesting platform** built with **React** and **Spring Boot**. Log trades across multiple accounts, journal them with screenshots/emotions/grades, analyze performance with real metrics, and practice on a **TradingView-style bar-replay** with drawing tools and risk-based position sizing.

> Phase 1 stores data in local CSV files behind clean repository interfaces, so a Phase 2 migration to MySQL is a drop-in change with no service rewrites.

---

## ✨ Features

- **Auth** — register / login / logout with JWT (BCrypt-hashed credentials)
- **Trade journal** — create / edit / delete / search; per-trade **screenshot upload, emotion, mood, grade (A/B/C), rules-followed checklist**
- **Multi-account** — personal & prop-firm accounts, each with initial + current balance; an account switcher that filters the whole app
- **Analytics** — net P&L, win rate, profit factor, expectancy, avg R, max drawdown, win/loss streaks, return %, plus breakdowns by symbol / strategy / emotion / day-of-week, an equity (balance-over-time) curve and a drawdown curve
- **Trading calendar** — daily & weekly P&L heat calendar
- **Risk metrics** — per-trade **Risk % / Return % / R-multiple**
- **Import / Export** — CSV import, and export to **CSV / Excel (.xlsx) / XML**
- **Replay & Backtest** — TradingView-style bar replay (play / step / seek / speed) with:
  - lightweight-charts candlesticks, VWAP, all timeframes (M5→MN)
  - **drawing tools**: horizontal line, trend line, rectangle, Fibonacci, text, long/short position boxes, measure — with **click-to-place, select, drag-to-adjust, and delete**
  - **risk-based order board**: enter Risk % + SL/TP in pips → auto lot sizing, live $ risk/reward and R:R
  - practice trades are tagged `REPLAY` and excluded from live analytics (with a toggle to include)

## 🧱 Tech stack

**Frontend:** React 18, Vite, React Router, Axios, Tailwind CSS, lightweight-charts, Recharts-free custom SVG charts
**Backend:** Java 21, Spring Boot 3, Spring Security + JWT, Apache Commons CSV, Apache POI (Excel), Jackson XML, Lombok, Maven
**Storage:** local CSV files (Phase 1) → MySQL (Phase 2, interfaces already in place)

## 🗂 Project structure

```
fxlearners-api/    Spring Boot backend (auth, account, trade, analytics, market, export, upload)
fxlearners-web/    React frontend (dashboard, trades, journal, replay, calendar, analytics)
```

## 🚀 Getting started

**Prerequisites:** JDK 21+, Maven, Node 18+.

### Backend
```bash
cd fxlearners-api
mvn spring-boot:run
```
Runs on `http://localhost:8080`. On first start it creates `data/` (CSV store) and generates sample candle datasets for backtest/replay.

### Frontend
```bash
cd fxlearners-web
cp .env.example .env        # optional; defaults to http://localhost:8080/api
npm install
npm run dev
```
Open `http://localhost:5173`, then register an account.

## 🏛 Architecture notes

- **Clean/layered**: Controller → Service → Repository interface → CSV implementation. Phase 2 adds a JPA implementation behind the same interfaces.
- **Strategy pattern** for P&L (per asset class) and for exports (CSV/Excel/XML).
- Thread-safe CSV store with per-file read/write locks and atomic writes.
- Uniform `ApiResponse` envelope + centralized exception handling.

## 🛣 Roadmap

- Phase 2: MySQL migration, MT5 history import / sync
- Replay: indicators (EMA/RSI/MACD), persisted drawings per symbol
- Live market-data provider integration

## 📄 License

MIT — see [LICENSE](LICENSE).
