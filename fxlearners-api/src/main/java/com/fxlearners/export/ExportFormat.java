package com.fxlearners.export;

/** Supported export formats with their MIME type and file extension. */
public enum ExportFormat {
    CSV("text/csv", "csv"),
    XLSX("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"),
    XML("application/xml", "xml");

    private final String contentType;
    private final String extension;

    ExportFormat(String contentType, String extension) {
        this.contentType = contentType;
        this.extension = extension;
    }

    public String contentType() {
        return contentType;
    }

    public String extension() {
        return extension;
    }

    public static ExportFormat from(String value) {
        for (ExportFormat f : values()) {
            if (f.name().equalsIgnoreCase(value)) return f;
        }
        throw new IllegalArgumentException("Unsupported export format: " + value);
    }
}
