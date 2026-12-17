package com.company.dooraccess.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Typed view of the {@code app.*} settings in application.yml.
 * The application refuses to start if a value is missing or invalid (for example a short JWT secret).
 */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(@Valid Jwt jwt, @Valid Admin admin, Seed seed, Cors cors) {

    /** Token signing settings. */
    public record Jwt(@NotBlank @Size(min = 32, message = "app.jwt.secret must be at least 32 characters") String secret,
                      @Min(5) long expiryMinutes) {}

    /** First administrator account, created at start-up when missing. */
    public record Admin(@Email @NotBlank String email, @NotBlank String password, @NotBlank String name) {}

    /** Whether sample employees and history are added to an empty database. */
    public record Seed(boolean sampleData) {}

    /** Browser origins allowed to call the API. */
    public record Cors(List<String> allowedOrigins) {}
}
