package com.fxlearners.export;

import com.fxlearners.trade.dto.TradeResponse;

import java.util.List;

/** Strategy for serializing trades into a specific export format. */
public interface TradeExporter {

    ExportFormat format();

    byte[] export(List<TradeResponse> trades);
}
