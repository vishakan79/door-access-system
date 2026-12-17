package com.company.dooraccess.controller;

import com.company.dooraccess.dto.PageResponse;
import com.company.dooraccess.dto.AccessUpdateRequest;
import com.company.dooraccess.dto.AvailabilityResponse;
import com.company.dooraccess.dto.BulkAccessUpdateRequest;
import com.company.dooraccess.dto.BulkAccessUpdateResponse;
import com.company.dooraccess.dto.EmployeeCounts;
import com.company.dooraccess.dto.EmployeeRequest;
import com.company.dooraccess.dto.EmployeeResponse;
import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * HTTP endpoints for employees and door access permission.
 * Only translates HTTP to service calls; all rules live in {@link EmployeeService}.
 */
@RestController
@RequestMapping("/api/employees")
@Tag(name = "Employees")
public class EmployeeController {

    /** Columns the list may be sorted by; anything else falls back to name. */
    private static final Set<String> SORTABLE = Set.of("name", "employeeId", "department", "rfid", "deviceId", "deviceName", "accessStatus", "createdAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @Operation(summary = "List employees", description = "Search by name or employee ID; filter by department and access status; paged and sorted.")
    @GetMapping
    public PageResponse<EmployeeResponse> list(@RequestParam(required = false) String search,
                                               @RequestParam(required = false) String department,
                                               @RequestParam(required = false) AccessStatus status,
                                               @PageableDefault(size = 10, sort = "name") Pageable pageable) {
        return service.search(search, department, status, safe(pageable));
    }

    /** Totals (all, allowed, not allowed) for the current search and department filter. */
    @Operation(summary = "Counts for the All / Allowed / Not allowed tabs")
    @GetMapping("/counts")
    public EmployeeCounts counts(@RequestParam(required = false) String search, @RequestParam(required = false) String department) {
        return service.counts(search, department);
    }

    /** Department names for the filter dropdown and the add/edit form. */
    @Operation(summary = "Department names in use")
    @GetMapping("/departments")
    public List<String> departments() {
        return service.departments();
    }

    @Operation(summary = "Check whether an employee ID and RFID number are free")
    @GetMapping("/availability")
    public AvailabilityResponse availability(@RequestParam(required = false) String employeeId,
                                             @RequestParam(required = false) String rfid,
                                             @RequestParam(required = false) Long excludeId) {
        return service.availability(employeeId, rfid, excludeId);
    }

    /** Returns one employee for the view screen. */
    @Operation(summary = "Get one employee")
    @GetMapping("/{id}")
    public EmployeeResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    /** Adds an employee. Returns 409 when the Employee ID or RFID already exists. */
    @Operation(summary = "Add an employee")
    @PostMapping
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request) {
        EmployeeResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/employees/" + created.id())).body(created);
    }

    /** Edits an employee. Duplicate Employee ID or RFID is rejected with 409. */
    @Operation(summary = "Edit an employee")
    @PutMapping("/{id}")
    public EmployeeResponse update(@PathVariable Long id, @Valid @RequestBody EmployeeRequest request) {
        return service.update(id, request);
    }

    /** Changes only the access status (Allowed / Not Allowed). */
    @Operation(summary = "Allow or block door access for one employee")
    @PatchMapping("/{id}/access")
    public EmployeeResponse setAccess(@PathVariable Long id, @Valid @RequestBody AccessUpdateRequest request) {
        return service.setAccess(id, request.status());
    }

    /** Changes the access status of several selected employees in one request. */
    @Operation(summary = "Allow or block door access for several employees")
    @PatchMapping("/access")
    public BulkAccessUpdateResponse setAccessBulk(@Valid @RequestBody BulkAccessUpdateRequest request) {
        return service.setAccess(request.ids(), request.status());
    }

    /** Caps the page size and drops unknown sort fields so a bad query string cannot cause a 500. */
    private static Pageable safe(Pageable p) {
        Sort sort = Sort.by(p.getSort().stream().filter(o -> SORTABLE.contains(o.getProperty())).toList());
        if (sort.isUnsorted()) sort = Sort.by("name");
        return PageRequest.of(Math.max(0, p.getPageNumber()), Math.min(Math.max(1, p.getPageSize()), MAX_PAGE_SIZE), sort.and(Sort.by("id")));
    }
}
