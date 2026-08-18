package com.fxlearners.export;

import com.fxlearners.trade.TradeService;
import com.fxlearners.trade.dto.TradeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/** Fetches the user's trades and renders them via the requested exporter. */
@Service
@RequiredArgsConstructor
public class ExportService {

    private final TradeService tradeService;
    private final ExporterFactory exporterFactory;

    public ExportResult export(String userId, String accountId, ExportFormat format) {
        List<TradeResponse> trades = tradeService.search(userId, accountId, null, null, null, null);
        byte[] data = exporterFactory.get(format).export(trades);
        String filename = "fxlearners-trades." + format.extension();
        return new ExportResult(filename, format.contentType(), data);
    }
}
