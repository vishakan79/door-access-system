package com.company.dooraccess.dto;

import java.time.Instant;

/** Token to send as {@code Authorization: Bearer <token>} on later requests, and when it stops working. */
public record LoginResponse(String token, Instant expiresAt, AdminProfile admin) {}
