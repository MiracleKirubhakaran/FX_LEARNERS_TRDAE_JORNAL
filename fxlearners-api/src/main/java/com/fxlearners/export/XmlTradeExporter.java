package com.fxlearners.export;

import com.fxlearners.trade.dto.TradeResponse;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class XmlTradeExporter implements TradeExporter {

    @Override
    public ExportFormat format() {
        return ExportFormat.XML;
    }

    @Override
    public byte[] export(List<TradeResponse> trades) {
        StringBuilder sb = new StringBuilder();
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<trades>\n");
        for (TradeResponse t : trades) {
            sb.append("  <trade>\n");
            List<String> cells = TradeCsvColumns.toCells(t);
            for (int i = 0; i < TradeCsvColumns.COLUMNS.length; i++) {
                String tag = TradeCsvColumns.COLUMNS[i];
                sb.append("    <").append(tag).append('>')
                        .append(escape(cells.get(i)))
                        .append("</").append(tag).append(">\n");
            }
            sb.append("  </trade>\n");
        }
        sb.append("</trades>\n");
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String escape(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
