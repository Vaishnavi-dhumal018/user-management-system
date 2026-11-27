package com.example.usermanagement.exception;

/**
 * Exception thrown when an email is already registered in the system.
 */
public class EmailAlreadyExistsException extends RuntimeException {

    public EmailAlreadyExistsException(String message) {
        super(message);
    }

    public EmailAlreadyExistsException(String email, Long existingId) {
        super("User with email '" + email + "' already exists" + (existingId != null ? " with ID: " + existingId : ""));
    }
}
