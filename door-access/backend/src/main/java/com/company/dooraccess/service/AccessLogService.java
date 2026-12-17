package com.company.dooraccess.service;

import static com.company.dooraccess.repository.AccessLogSpecifications.hasResult;
import static com.company.dooraccess.repository.AccessLogSpecifications.matchesSearch;
import static com.company.dooraccess.repository.AccessLogSpecifications.since;

import com.company.dooraccess.dto.AccessLogResponse;
import com.company.dooraccess.dto.AccessStats;
import com.company.dooraccess.entity.AccessResult;
import com.company.dooraccess.mapper.AccessLogMapper;
import com.company.dooraccess.repository.AccessLogRepository;
import com.company.dooraccess.dto.PageResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads the access history: filtered pages, the latest attempts and today's totals. */
@Service
@Transactional(readOnly = true)
public class AccessLogService {

    private final AccessLogRepository repository;
    private final AccessLogMapper mapper;
    private final Clock clock;

    public AccessLogService(AccessLogRepository repository, AccessLogMapper mapper, Clock clock) {
        this.repository = repository;
        this.mapper = mapper;
        this.clock = clock;
    }

    /** Access history page, newest first, filtered by name or ID, result and start time. */
    public PageResponse<AccessLogResponse> search(String search, AccessResult result, Instant from, Pageable pageable) {
        var spec = matchesSearch(search).and(hasResult(result)).and(since(from));
        return PageResponse.of(repository.findAll(spec, pageable), mapper::toResponse);
    }

    /** The five most recent access attempts (dashboard). */
    public List<AccessLogResponse> latest() {
        return repository.findTop5ByOrderByOccurredAtDescIdDesc().stream().map(mapper::toResponse).toList();
    }

    /**
     * Totals since a moment. When {@code since} is null, "today" starts at midnight in {@code zone}
     * (the browser sends its own time zone, so "today" matches what the admin sees).
     */
    public AccessStats stats(Instant since, ZoneId zone) {
        Instant from = since != null ? since : LocalDate.now(clock.withZone(zone)).atStartOfDay(zone).toInstant();
        long attempts = repository.countByOccurredAtGreaterThanEqual(from);
        long granted = repository.countByOccurredAtGreaterThanEqualAndResult(from, AccessResult.GRANTED);
        return new AccessStats(from, attempts, granted, attempts - granted);
    }
}
