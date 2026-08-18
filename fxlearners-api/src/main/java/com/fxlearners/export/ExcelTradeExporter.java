package com.fxlearners.export;

import com.fxlearners.common.exception.CsvStorageException;
import com.fxlearners.trade.dto.TradeResponse;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

/** Real .xlsx export using Apache POI. */
@Component
public class ExcelTradeExporter implements TradeExporter {

    @Override
    public ExportFormat format() {
        return ExportFormat.XLSX;
    }

    @Override
    public byte[] export(List<TradeResponse> trades) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Trades");

            Font bold = workbook.createFont();
            bold.setBold(true);
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(bold);

            Row header = sheet.createRow(0);
            for (int i = 0; i < TradeCsvColumns.COLUMNS.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(TradeCsvColumns.COLUMNS[i]);
                cell.setCellStyle(headerStyle);
            }

            int r = 1;
            for (TradeResponse trade : trades) {
                Row row = sheet.createRow(r++);
                List<String> cells = TradeCsvColumns.toCells(trade);
                for (int i = 0; i < cells.size(); i++) {
                    row.createCell(i).setCellValue(cells.get(i));
                }
            }

            for (int i = 0; i < TradeCsvColumns.COLUMNS.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new CsvStorageException("Failed to build Excel export", e);
        }
    }
}
