package com.company.dooraccess.dto;

import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.entity.Employee;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Body of "add employee" and "edit employee". Every field is required.
 * Codes allow letters, numbers and dashes, for example EMP-1013, RF-1234-5678, DEV-101.
 */
public record EmployeeRequest(
    @NotBlank(message = "Employee name is required")
    @Size(min = 3, max = 120, message = "Enter the full name (3 to 120 characters)")
    String name,

    @NotBlank(message = "Employee ID is required")
    @Size(max = 40, message = "Employee ID can be up to 40 characters")
    @Pattern(regexp = "^\\s*[A-Za-z0-9-]+\\s*$", message = "Use letters, numbers and dashes only")
    String employeeId,

    @NotBlank(message = "Department is required")
    @Size(max = 80, message = "Department can be up to 80 characters")
    String department,

    @NotBlank(message = "RFID number is required")
    @Size(max = 60, message = "RFID number can be up to 60 characters")
    @Pattern(regexp = "^\\s*[A-Za-z0-9-]+\\s*$", message = "Use letters, numbers and dashes only")
    String rfid,

    @NotBlank(message = "Device ID is required")
    @Size(max = 40, message = "Device ID can be up to 40 characters")
    @Pattern(regexp = "^\\s*[A-Za-z0-9-]+\\s*$", message = "Use letters, numbers and dashes only")
    String deviceId,

    @NotBlank(message = "Device name is required")
    @Size(max = 80, message = "Device name can be up to 80 characters")
    String deviceName,

    @NotNull(message = "Access status is required")
    AccessStatus accessStatus
) {}
