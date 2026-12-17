package com.company.dooraccess.dto;

import com.company.dooraccess.dto.AccessLogResponse;
import java.util.List;

/**
 * Everything the dashboard shows, in one request.
 *
 * @param totalEmployees  all employees
 * @param allowed         employees with access ALLOWED
 * @param notAllowed      employees with access NOT_ALLOWED
 * @param registeredCards employees with an RFID card (every employee has one: RFID is required)
 * @param departments     employees per department, largest first
 * @param recentAttempts  five latest card taps
 */
public record DashboardSummary(long totalEmployees, long allowed, long notAllowed, long registeredCards,
                               List<DepartmentCount> departments, List<AccessLogResponse> recentAttempts) {

    public record DepartmentCount(String name, long count) {}
}
