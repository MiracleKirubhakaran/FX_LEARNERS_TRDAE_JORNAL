package com.fxlearners.trade;

import com.fxlearners.account.AccountRepository;
import com.fxlearners.common.exception.BadRequestException;
import com.fxlearners.common.exception.ResourceNotFoundException;
import com.fxlearners.pnl.PnlCalculatorResolver;
import com.fxlearners.trade.dto.TradeRequest;
import com.fxlearners.trade.dto.TradeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/** Trade CRUD + search, scoped to the owning user, with server-side P&L calculation. */
@Service
@RequiredArgsConstructor
public class TradeService {

    private final TradeRepository tradeRepository;
    private final AccountRepository accountRepository;
    private final PnlCalculatorResolver pnlResolver;

    /** Search/filter the user's trades. All parameters are optional. */
    public List<TradeResponse> search(String userId, String accountId, String symbol,
                                      LocalDate from, LocalDate to, String query) {
        String q = query == null ? "" : query.trim().toLowerCase();
        return tradeRepository.findByUserId(userId).stream()
                .filter(t -> accountId == null || accountId.isBlank() || accountId.equals(t.getAccountId()))
                .filter(t -> symbol == null || symbol.isBlank()
                        || (t.getSymbol() != null && t.getSymbol().equalsIgnoreCase(symbol)))
                .filter(t -> from == null || (t.getTradeDate() != null && !t.getTradeDate().isBefore(from)))
                .filter(t -> to == null || (t.getTradeDate() != null && !t.getTradeDate().isAfter(to)))
                .filter(t -> q.isEmpty() || matches(t, q))
                .sorted(Comparator.comparing(Trade::getTradeDate, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(TradeResponse::from)
                .toList();
    }

    public TradeResponse get(String userId, String id) {
        return TradeResponse.from(require(userId, id));
    }

    public TradeResponse create(String userId, TradeRequest request) {
        validateAccount(userId, request.accountId());
        Trade trade = apply(new Trade(), userId, request);
        trade.setId(UUID.randomUUID().toString());
        trade.setCreatedAt(Instant.now());
        trade.setUpdatedAt(Instant.now());
        return TradeResponse.from(tradeRepository.save(trade));
    }

    public TradeResponse update(String userId, String id, TradeRequest request) {
        Trade existing = require(userId, id);
        validateAccount(userId, request.accountId());
        apply(existing, userId, request);
        existing.setUpdatedAt(Instant.now());
        return TradeResponse.from(tradeRepository.save(existing));
    }

    public void delete(String userId, String id) {
        if (!tradeRepository.deleteByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Trade", id);
        }
    }

    /** Map request onto a trade entity and (re)compute derived fields. */
    private Trade apply(Trade trade, String userId, TradeRequest r) {
        trade.setUserId(userId);
        trade.setAccountId(r.accountId());
        trade.setTradeDate(r.tradeDate());
        trade.setSymbol(r.symbol().trim().toUpperCase());
        trade.setAssetClass(r.assetClass());
        trade.setDirection(r.direction());
        trade.setEntryPrice(r.entryPrice());
        trade.setExitPrice(r.exitPrice());
        trade.setQuantity(r.quantity());
        trade.setStopLoss(r.stopLoss());
        trade.setTakeProfit(r.takeProfit());
        trade.setStrategy(r.strategy());
        trade.setNotes(r.notes());
        trade.setEmotion(r.emotion());
        trade.setMood(r.mood());
        trade.setScreenshotUrl(r.screenshotUrl());
        trade.setGrade(r.grade());
        trade.setFollowedRules(r.followedRules());
        trade.setRiskPct(r.riskPct());
        trade.setSource(r.source() == null || r.source().isBlank() ? "MANUAL" : r.source());
        trade.setStatus(r.exitPrice() == null ? TradeStatus.OPEN : TradeStatus.CLOSED);

        boolean manual = r.pnlManual() && r.pnl() != null;
        trade.setPnlManual(manual);
        trade.setPnl(manual ? r.pnl() : pnlResolver.calculate(trade));
        return trade;
    }

    private void validateAccount(String userId, String accountId) {
        if (accountRepository.findByIdAndUserId(accountId, userId).isEmpty()) {
            throw new BadRequestException("Unknown account: " + accountId);
        }
    }

    private Trade require(String userId, String id) {
        return tradeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Trade", id));
    }

    private boolean matches(Trade t, String q) {
        return contains(t.getSymbol(), q) || contains(t.getStrategy(), q)
                || contains(t.getNotes(), q) || contains(t.getDirection() == null ? null : t.getDirection().name(), q);
    }

    private boolean contains(String value, String q) {
        return value != null && value.toLowerCase().contains(q);
    }
}
