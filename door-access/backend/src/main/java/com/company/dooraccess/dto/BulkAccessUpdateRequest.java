package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Body of "allow or block several employees at once". */
public record BulkAccessUpdateRequest(
    @NotEmpty(message = "Select at least one employee") @Size(max = 500, message = "Up to 500 employees at a time") List<Long> ids,
    @NotNull(message = "Access status is required") AccessStatus status) {}
