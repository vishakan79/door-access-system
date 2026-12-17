package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessStatus;
import jakarta.validation.constraints.NotNull;

/** Body of "allow or block one employee". */
public record AccessUpdateRequest(@NotNull(message = "Access status is required") AccessStatus status) {}
