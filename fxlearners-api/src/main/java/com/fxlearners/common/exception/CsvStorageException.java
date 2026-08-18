package com.fxlearners.common.exception;

/** Wraps low-level I/O failures from the CSV storage layer. Maps to HTTP 500. */
public class CsvStorageException extends RuntimeException {

    public CsvStorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
