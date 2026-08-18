package com.fxlearners.common.exception;

/** Thrown for semantically invalid requests not caught by bean validation. Maps to HTTP 400. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
