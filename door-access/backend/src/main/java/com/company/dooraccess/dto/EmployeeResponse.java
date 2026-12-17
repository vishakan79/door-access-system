package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessStatus;
import java.time.Instant;

/** An employee as returned by the API. */
public record EmployeeResponse(Long id, String name, String employeeId, String department, String rfid,
                               String deviceId, String deviceName, AccessStatus accessStatus,
                               Instant createdAt, Instant updatedAt) {}
