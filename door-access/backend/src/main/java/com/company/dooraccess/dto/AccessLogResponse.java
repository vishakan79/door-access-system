package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessResult;
import java.time.Instant;

/** One row of the access history. */
public record AccessLogResponse(Long id, Long employeeRef, String employeeName, String employeeId, String rfid,
                                String deviceId, String deviceName, AccessResult result, String reason, Instant occurredAt) {}
