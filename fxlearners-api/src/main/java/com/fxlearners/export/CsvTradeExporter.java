package com.fxlearners.export;

import com.fxlearners.common.exception.CsvStorageException;
import com.fxlearners.trade.dto.TradeResponse;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class CsvTradeExporter implements TradeExporter {

    @Override
    public ExportFormat format() {
        return ExportFormat.CSV;
    }

    @Override
    public byte[] export(List<TradeResponse> trades) {
        StringWriter writer = new StringWriter();
        try (CSVPrinter printer = new CSVPrinter(writer,
                CSVFormat.DEFAULT.builder().setHeader(TradeCsvColumns.COLUMNS).build())) {
            for (TradeResponse t : trades) {
                printer.printRecord(TradeCsvColumns.toCells(t));
            }
        } catch (IOException e) {
            throw new CsvStorageException("Failed to build CSV export", e);
        }
        return writer.toString().getBytes(StandardCharsets.UTF_8);
    }
}
