package com.company.dooraccess.repository;

import com.company.dooraccess.entity.AccessLog;
import com.company.dooraccess.entity.AccessResult;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/** Database access for the access history. */
public interface AccessLogRepository extends JpaRepository<AccessLog, Long>, JpaSpecificationExecutor<AccessLog> {

    List<AccessLog> findTop5ByOrderByOccurredAtDescIdDesc();

    long countByOccurredAtGreaterThanEqual(Instant since);

    long countByOccurredAtGreaterThanEqualAndResult(Instant since, AccessResult result);
}
