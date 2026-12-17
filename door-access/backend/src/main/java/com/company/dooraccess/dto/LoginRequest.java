package com.company.dooraccess.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** Sign-in form. */
public record LoginRequest(@NotBlank(message = "Enter your work email") @Email(message = "Enter an email like name@company.com") String email,
                           @NotBlank(message = "Enter your password") String password) {}
