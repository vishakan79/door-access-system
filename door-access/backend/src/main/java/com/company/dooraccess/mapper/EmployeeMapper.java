package com.company.dooraccess.mapper;

import com.company.dooraccess.dto.EmployeeRequest;
import com.company.dooraccess.dto.EmployeeResponse;
import com.company.dooraccess.entity.Employee;
import java.util.Locale;
import org.springframework.stereotype.Component;

/** Converts between the API shapes and the entity, and cleans input (trim, upper-case codes). */
@Component
public class EmployeeMapper {

    /** Employee entity to API response. */
    public EmployeeResponse toResponse(Employee e) {
        return new EmployeeResponse(e.getId(), e.getName(), e.getEmployeeId(), e.getDepartment(), e.getRfid(),
            e.getDeviceId(), e.getDeviceName(), e.getAccessStatus(), e.getCreatedAt(), e.getUpdatedAt());
    }

    /** Request to a new Employee: trims text and upper-cases Employee ID and RFID. */
    public Employee toNewEntity(EmployeeRequest r) {
        return new Employee(clean(r.name()), code(r.employeeId()), clean(r.department()), code(r.rfid()),
            code(r.deviceId()), clean(r.deviceName()), r.accessStatus());
    }

    /** Copies every editable field from the request onto an existing employee. */
    public void apply(EmployeeRequest r, Employee e) {
        e.setName(clean(r.name()));
        e.setEmployeeId(code(r.employeeId()));
        e.setDepartment(clean(r.department()));
        e.setRfid(code(r.rfid()));
        e.setDeviceId(code(r.deviceId()));
        e.setDeviceName(clean(r.deviceName()));
        e.setAccessStatus(r.accessStatus());
    }

    /** Trims and collapses repeated spaces in free text. */
    public static String clean(String s) {
        return s == null ? null : s.trim().replaceAll("\\s+", " ");
    }

    /** Codes are compared case-insensitively, so they are stored trimmed and in upper case. */
    public static String code(String s) {
        return s == null ? null : s.trim().toUpperCase(Locale.ROOT);
    }
}
