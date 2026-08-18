package com.fxlearners.common.csv;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** Null-safe helpers for converting between CSV string cells and typed values. */
public final class CsvRows {

    private CsvRows() {
    }

    public static String str(String value) {
        return value == null ? "" : value;
    }

    public static String fromInstant(Instant value) {
        return value == null ? "" : value.toString();
    }

    public static Instant toInstant(String value) {
        return isBlank(value) ? null : Instant.parse(value);
    }

    public static String fromDate(LocalDate value) {
        return value == null ? "" : value.toString();
    }

    public static LocalDate toDate(String value) {
        return isBlank(value) ? null : LocalDate.parse(value);
    }

    public static String fromDecimal(BigDecimal value) {
        return value == null ? "" : value.toPlainString();
    }

    public static BigDecimal toDecimal(String value) {
        return isBlank(value) ? null : new BigDecimal(value.trim());
    }

    public static boolean toBool(String value) {
        return "true".equalsIgnoreCase(str(value).trim());
    }

    public static String fromDouble(Double value) {
        return value == null ? "" : value.toString();
    }

    public static Double toDoubleOrNull(String value) {
        return isBlank(value) ? null : Double.valueOf(value.trim());
    }

    public static String fromBoolean(Boolean value) {
        return value == null ? "" : value.toString();
    }

    public static Boolean toBooleanOrNull(String value) {
        return isBlank(value) ? null : Boolean.valueOf(value.trim());
    }

    public static String fromInt(Integer value) {
        return value == null ? "" : value.toString();
    }

    public static Integer toInt(String value) {
        return isBlank(value) ? null : Integer.valueOf(value.trim());
    }

    public static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
