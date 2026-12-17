package com.company.dooraccess.exception;

import java.util.Map;

/**
 * Thrown when a unique value (employee ID, RFID number) is already used by another employee.
 * Mapped to HTTP 409 with one message per field, so the form can highlight the right input.
 */
public class DuplicateFieldException extends RuntimeException {
    private final Map<String, String> fieldErrors;

    public DuplicateFieldException(Map<String, String> fieldErrors) {
        super("Some values are already in use");
        this.fieldErrors = Map.copyOf(fieldErrors);
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
