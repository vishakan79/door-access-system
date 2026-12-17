package com.company.dooraccess.repository;

import com.company.dooraccess.entity.AccessLog;
import com.company.dooraccess.entity.AccessResult;
import java.time.Instant;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/** WHERE clauses for the access history filters. Empty values mean "no filter". */
public final class AccessLogSpecifications {

    private AccessLogSpecifications() {}

    /** Case-insensitive match on employee name or employee ID. */
    public static Specification<AccessLog> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(search)) return cb.conjunction();
            String like = "%" + search.trim().toLowerCase() + "%";
            return cb.or(cb.like(cb.lower(root.get("employeeName")), like), cb.like(cb.lower(root.get("employeeCode")), like));
        };
    }

    /** Filter: granted or denied (no filter when null). */
    public static Specification<AccessLog> hasResult(AccessResult result) {
        return (root, query, cb) -> result == null ? cb.conjunction() : cb.equal(root.get("result"), result);
    }

    /** Filter: attempts at or after a time (no filter when null). */
    public static Specification<AccessLog> since(Instant from) {
        return (root, query, cb) -> from == null ? cb.conjunction() : cb.greaterThanOrEqualTo(root.get("occurredAt"), from);
    }
}
