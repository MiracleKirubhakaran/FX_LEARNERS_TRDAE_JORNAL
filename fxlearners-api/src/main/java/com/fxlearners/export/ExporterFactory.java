package com.fxlearners.export;

import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** Resolves the {@link TradeExporter} registered for a given format. */
@Component
public class ExporterFactory {

    private final Map<ExportFormat, TradeExporter> exporters = new EnumMap<>(ExportFormat.class);

    public ExporterFactory(List<TradeExporter> registered) {
        registered.forEach(e -> exporters.put(e.format(), e));
    }

    public TradeExporter get(ExportFormat format) {
        TradeExporter exporter = exporters.get(format);
        if (exporter == null) {
            throw new IllegalArgumentException("No exporter for format: " + format);
        }
        return exporter;
    }
}
