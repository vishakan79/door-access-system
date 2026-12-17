package com.company.dooraccess.dto;

import java.time.Instant;

/** Attempts, granted and denied since {@code since} (start of today unless the client says otherwise). */
public record AccessStats(Instant since, long attempts, long granted, long denied) {}
