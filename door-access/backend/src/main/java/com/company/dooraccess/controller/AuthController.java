package com.company.dooraccess.controller;

import com.company.dooraccess.dto.AdminProfile;
import com.company.dooraccess.dto.LoginRequest;
import com.company.dooraccess.dto.LoginResponse;
import com.company.dooraccess.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sign-in and "who am I". Sign-out is client-side: the console forgets the token. */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    /** Checks the email and password and returns a JWT with the admin profile. */
    @Operation(summary = "Sign in and get a token")
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return service.login(request);
    }

    /** Returns the signed-in admin; the frontend uses it to restore a session on refresh. */
    @Operation(summary = "The signed-in administrator")
    @GetMapping("/me")
    public AdminProfile me(@AuthenticationPrincipal Jwt jwt) {
        return service.profile(jwt.getSubject());
    }
}
