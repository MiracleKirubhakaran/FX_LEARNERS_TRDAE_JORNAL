package com.fxlearners.export;

/** A rendered export payload ready to stream to the client. */
public record ExportResult(String filename, String contentType, byte[] data) {
}
