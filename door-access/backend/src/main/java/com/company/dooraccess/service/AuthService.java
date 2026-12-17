package com.company.dooraccess.service;

import com.company.dooraccess.dto.AdminProfile;
import com.company.dooraccess.dto.LoginRequest;
import com.company.dooraccess.dto.LoginResponse;
import com.company.dooraccess.entity.AdminUser;
import com.company.dooraccess.repository.AdminUserRepository;
import com.company.dooraccess.exception.NotFoundException;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Administrator sign-in. A wrong email and a wrong password give the same message,
 * so the login form cannot be used to find out which emails exist.
 */
@Service
@Transactional(readOnly = true)
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    static final String BAD_LOGIN = "Email or password is incorrect.";

    private final AdminUserRepository admins;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService tokens;

    public AuthService(AdminUserRepository admins, PasswordEncoder passwordEncoder, JwtTokenService tokens) {
        this.admins = admins;
        this.passwordEncoder = passwordEncoder;
        this.tokens = tokens;
    }

    /** Verifies the password (BCrypt) and issues a token. Wrong email or password gives the same error. */
    public LoginResponse login(LoginRequest request) {
        AdminUser admin = admins.findByEmail(request.email().trim().toLowerCase(Locale.ROOT))
            .filter(a -> passwordEncoder.matches(request.password(), a.getPasswordHash()))
            .orElseThrow(() -> {
                log.warn("Failed sign-in for {}", request.email());
                return new BadCredentialsException(BAD_LOGIN);
            });
        var token = tokens.issue(admin);
        return new LoginResponse(token.value(), token.expiresAt(), new AdminProfile(admin.getEmail(), admin.getFullName()));
    }

    /** Loads the admin profile for the signed-in email. */
    public AdminProfile profile(String email) {
        return admins.findByEmail(email).map(a -> new AdminProfile(a.getEmail(), a.getFullName()))
            .orElseThrow(() -> new NotFoundException("Administrator not found"));
    }
}
