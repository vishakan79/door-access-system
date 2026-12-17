package com.company.dooraccess.repository;

import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.entity.Employee;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/**
 * Reusable WHERE clauses for the employee list. Each returns "no filter" when its value is empty,
 * so they can always be combined: search AND department AND status.
 */
public final class EmployeeSpecifications {

    private EmployeeSpecifications() {}

    /** Case-insensitive match on employee name or employee ID. */
    public static Specification<Employee> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(search)) return cb.conjunction();
            String like = "%" + search.trim().toLowerCase() + "%";
            return cb.or(cb.like(cb.lower(root.get("name")), like), cb.like(cb.lower(root.get("employeeId")), like));
        };
    }

    /** Filter: one department (no filter when blank). */
    public static Specification<Employee> inDepartment(String department) {
        return (root, query, cb) -> StringUtils.hasText(department) ? cb.equal(root.get("department"), department) : cb.conjunction();
    }

    /** Filter: Allowed or Not Allowed (no filter when null). */
    public static Specification<Employee> hasStatus(AccessStatus status) {
        return (root, query, cb) -> status == null ? cb.conjunction() : cb.equal(root.get("accessStatus"), status);
    }
}
