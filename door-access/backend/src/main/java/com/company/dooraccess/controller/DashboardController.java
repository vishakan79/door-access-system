package com.company.dooraccess.controller;

import com.company.dooraccess.dto.DashboardSummary;
import com.company.dooraccess.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Dashboard endpoint. */
@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    /** One call with everything the dashboard shows. */
    @Operation(summary = "Summary cards, department chart and recent access attempts")
    @GetMapping("/summary")
    public DashboardSummary summary() {
        return service.summary();
    }
}
