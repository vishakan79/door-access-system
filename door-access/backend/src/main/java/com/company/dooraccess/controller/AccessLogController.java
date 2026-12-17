package com.company.dooraccess.controller;

import com.company.dooraccess.dto.AccessLogResponse;
import com.company.dooraccess.dto.AccessStats;
import com.company.dooraccess.entity.AccessResult;
import com.company.dooraccess.service.AccessLogService;
import com.company.dooraccess.dto.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.Instant;
import java.time.ZoneId;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Access history endpoints (read only). */
@RestController
@RequestMapping("/api/access-logs")
@Tag(name = "Access history")
public class AccessLogController {

    private final AccessLogService service;

    public AccessLogController(AccessLogService service) {
        this.service = service;
    }

    @Operation(summary = "Search the access history", description = "Newest first. Filter by employee name or ID, result and start time.")
    @GetMapping
    public PageResponse<AccessLogResponse> list(@RequestParam(required = false) String search,
                                                @RequestParam(required = false) AccessResult result,
                                                @RequestParam(required = false) Instant from,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "15") int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100),
            Sort.by(Sort.Order.desc("occurredAt"), Sort.Order.desc("id")));
        return service.search(search, result, from, pageable);
    }

    @Operation(summary = "Attempts, granted and denied today", description = "Pass the browser's time zone, for example Asia/Kolkata.")
    @GetMapping("/stats")
    public AccessStats stats(@RequestParam(required = false) Instant since,
                             @RequestParam(defaultValue = "UTC") String zone) {
        return service.stats(since, ZoneId.of(zone));
    }
}
