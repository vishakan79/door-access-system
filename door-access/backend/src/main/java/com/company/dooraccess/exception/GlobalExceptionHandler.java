package com.company.dooraccess.exception;

import com.company.dooraccess.entity.AccessStatus;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.core.PropertyReferenceException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Turns exceptions into consistent RFC 9457 "problem" JSON:
 * <pre>{ "title": "...", "status": 409, "detail": "...", "errors": { "rfid": "..." } }</pre>
 * {@code errors} is present for validation and duplicate problems and is keyed by request field name.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /** 400: Bean Validation failed on a request body. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail validation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(fe -> errors.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Check the highlighted fields.");
        pd.setTitle("Validation failed");
        pd.setProperty("errors", errors);
        return pd;
    }

    /** 409: employee ID or RFID already taken. */
    @ExceptionHandler(DuplicateFieldException.class)
    ProblemDetail duplicate(DuplicateFieldException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Some values are already used by another employee.");
        pd.setTitle("Duplicate value");
        pd.setProperty("errors", ex.getFieldErrors());
        return pd;
    }

    /** 409: a unique index caught a duplicate that slipped past the service check (two saves at once). */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail integrity(DataIntegrityViolationException ex) {
        log.warn("Integrity violation: {}", ex.getMostSpecificCause().getMessage());
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "This record conflicts with an existing one. Refresh and try again.");
        pd.setTitle("Conflict");
        return pd;
    }

    /** 409: someone else saved the same employee in the meantime. */
    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail stale(OptimisticLockingFailureException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "This employee was changed by someone else. Reload and try again.");
        pd.setTitle("Conflict");
        return pd;
    }

    /** 404 */
    @ExceptionHandler(NotFoundException.class)
    ProblemDetail notFound(NotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("Not found");
        return pd;
    }

    /** 401: wrong email or password at login. */
    @ExceptionHandler(BadCredentialsException.class)
    ProblemDetail badCredentials(BadCredentialsException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, ex.getMessage());
        pd.setTitle("Sign in failed");
        return pd;
    }

    /** 400: body is not valid JSON, or a value has the wrong type (for example an unknown access status). */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    ProblemDetail unreadable(HttpMessageNotReadableException ex) {
        String detail = ex.getMessage() != null && ex.getMessage().contains("AccessStatus")
            ? "Access status must be ALLOWED or NOT_ALLOWED."
            : "The request body is not valid JSON or a value has the wrong type.";
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail);
        pd.setTitle("Bad request");
        return pd;
    }

    /** 400: wrong query parameter type, unknown sort field or unknown time zone. */
    @ExceptionHandler({MethodArgumentTypeMismatchException.class, PropertyReferenceException.class,
                       IllegalArgumentException.class, java.time.DateTimeException.class})
    /** Turns malformed requests (bad type, bad sort field) into a clear 400 message. */
    ProblemDetail badRequest(Exception ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "The request is not valid: " + shortMessage(ex));
        pd.setTitle("Bad request");
        return pd;
    }

    /** Shortens a technical exception message so internals are not shown to the user. */
    private static String shortMessage(Exception ex) {
        String m = ex.getMessage() == null ? ex.getClass().getSimpleName() : ex.getMessage();
        return m.length() > 160 ? m.substring(0, 160) : m;
    }
}
