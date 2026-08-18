package com.fxlearners.trade;

import java.util.List;
import java.util.Optional;

/** Persistence abstraction for trades, scoped by owning user. */
public interface TradeRepository {

    Trade save(Trade trade);

    void saveAll(List<Trade> trades);

    List<Trade> findByUserId(String userId);

    Optional<Trade> findByIdAndUserId(String id, String userId);

    boolean deleteByIdAndUserId(String id, String userId);
}
