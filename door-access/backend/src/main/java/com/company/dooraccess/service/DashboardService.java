package com.company.dooraccess.service;

import com.company.dooraccess.service.AccessLogService;
import com.company.dooraccess.dto.DashboardSummary;
import com.company.dooraccess.dto.DashboardSummary.DepartmentCount;
import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Builds the dashboard summary from the employee table and the access history. */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final EmployeeRepository employees;
    private final AccessLogService accessLogs;

    public DashboardService(EmployeeRepository employees, AccessLogService accessLogs) {
        this.employees = employees;
        this.accessLogs = accessLogs;
    }

    /** Totals for the four summary cards, the department chart and the latest access attempts. */
    public DashboardSummary summary() {
        long total = employees.count();
        long allowed = employees.countByAccessStatus(AccessStatus.ALLOWED);
        var departments = employees.countByDepartment().stream()
            .map(d -> new DepartmentCount(d.getName(), d.getTotal())).toList();
        // RFID is mandatory and unique, so every employee row is one registered card.
        return new DashboardSummary(total, allowed, total - allowed, total, departments, accessLogs.latest());
    }
}
