package com.company.dooraccess.service;

import static com.company.dooraccess.repository.EmployeeSpecifications.hasStatus;
import static com.company.dooraccess.repository.EmployeeSpecifications.inDepartment;
import static com.company.dooraccess.repository.EmployeeSpecifications.matchesSearch;

import com.company.dooraccess.dto.PageResponse;
import com.company.dooraccess.exception.DuplicateFieldException;
import com.company.dooraccess.exception.NotFoundException;
import com.company.dooraccess.dto.AvailabilityResponse;
import com.company.dooraccess.dto.BulkAccessUpdateResponse;
import com.company.dooraccess.dto.EmployeeCounts;
import com.company.dooraccess.dto.EmployeeRequest;
import com.company.dooraccess.dto.EmployeeResponse;
import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.entity.Employee;
import com.company.dooraccess.mapper.EmployeeMapper;
import com.company.dooraccess.repository.EmployeeRepository;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Business rules for employees and their door access permission.
 *
 * <ul>
 *   <li>Employee ID and RFID number must be unique (compared ignoring case and spaces).</li>
 *   <li>Access status can be changed at any time, for one employee or many.</li>
 *   <li>Only this service writes employee rows; controllers never touch the repository.</li>
 * </ul>
 */
@Service
@Transactional(readOnly = true)
public class EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeService.class);

    private final EmployeeRepository repository;
    private final EmployeeMapper mapper;

    public EmployeeService(EmployeeRepository repository, EmployeeMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    /** One page of employees matching the search text, department and access status. */
    public PageResponse<EmployeeResponse> search(String search, String department, AccessStatus status, Pageable pageable) {
        Specification<Employee> spec = matchesSearch(search).and(inDepartment(department)).and(hasStatus(status));
        return PageResponse.of(repository.findAll(spec, pageable), mapper::toResponse);
    }

    /** Counts for the status tabs. Uses the same search and department as the list, ignoring status. */
    public EmployeeCounts counts(String search, String department) {
        Specification<Employee> base = matchesSearch(search).and(inDepartment(department));
        long all = repository.count(base);
        long allowed = repository.count(base.and(hasStatus(AccessStatus.ALLOWED)));
        return new EmployeeCounts(all, allowed, all - allowed);
    }

    /** Finds one employee or throws NotFoundException. */
    public EmployeeResponse get(Long id) {
        return mapper.toResponse(find(id));
    }

    /** Distinct department names, sorted. */
    public List<String> departments() {
        return repository.findDepartments();
    }

    /** Creates an employee after checking that employee ID and RFID are not already used. */
    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        Employee employee = mapper.toNewEntity(request);
        assertUnique(employee.getEmployeeId(), employee.getRfid(), null);
        Employee saved = repository.saveAndFlush(employee);
        log.info("Employee {} created with access {}", saved.getEmployeeId(), saved.getAccessStatus());
        return mapper.toResponse(saved);
    }

    /** Updates every field of an employee. The employee's own values do not count as duplicates. */
    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = find(id);
        assertUnique(EmployeeMapper.code(request.employeeId()), EmployeeMapper.code(request.rfid()), id);
        mapper.apply(request, employee);
        Employee saved = repository.saveAndFlush(employee);
        log.info("Employee {} updated", saved.getEmployeeId());
        return mapper.toResponse(saved);
    }

    /** Allows or blocks door access for one employee. */
    @Transactional
    public EmployeeResponse setAccess(Long id, AccessStatus status) {
        Employee employee = find(id);
        employee.setAccessStatus(status);
        log.info("Access for {} set to {}", employee.getEmployeeId(), status);
        return mapper.toResponse(repository.saveAndFlush(employee));
    }

    /**
     * Allows or blocks door access for several employees. All ids must exist; otherwise nothing changes,
     * so the admin never ends up with half of a bulk action applied.
     */
    @Transactional
    public BulkAccessUpdateResponse setAccess(List<Long> ids, AccessStatus status) {
        LinkedHashSet<Long> unique = new LinkedHashSet<>(ids);
        unique.removeIf(Objects::isNull);
        List<Employee> employees = repository.findAllById(unique);
        if (employees.size() != unique.size()) {
            unique.removeAll(employees.stream().map(Employee::getId).toList());
            throw new NotFoundException("No employee with id " + unique.iterator().next());
        }
        employees.forEach(e -> e.setAccessStatus(status));
        repository.saveAllAndFlush(employees);
        log.info("Access for {} employees set to {}", employees.size(), status);
        return new BulkAccessUpdateResponse(employees.size(), status);
    }

    /** Live check for the form: is this employee ID / RFID free? {@code excludeId} is the employee being edited. */
    public AvailabilityResponse availability(String employeeId, String rfid, Long excludeId) {
        Optional<Employee> idOwner = StringUtils.hasText(employeeId)
            ? repository.findByEmployeeId(EmployeeMapper.code(employeeId)).filter(e -> !e.getId().equals(excludeId)) : Optional.empty();
        Optional<Employee> rfOwner = StringUtils.hasText(rfid)
            ? repository.findByRfid(EmployeeMapper.code(rfid)).filter(e -> !e.getId().equals(excludeId)) : Optional.empty();
        return new AvailabilityResponse(idOwner.isEmpty(), idOwner.map(Employee::getName).orElse(null),
            rfOwner.isEmpty(), rfOwner.map(Employee::getName).orElse(null));
    }

    /** Loads an employee by database id or throws NotFoundException. */
    private Employee find(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("No employee with id " + id));
    }

    /** Collects every duplicate at once so the form can show all problems together. */
    private void assertUnique(String employeeId, String rfid, Long excludeId) {
        Map<String, String> errors = new LinkedHashMap<>();
        repository.findByEmployeeId(employeeId).filter(e -> !e.getId().equals(excludeId))
            .ifPresent(e -> errors.put("employeeId", "This ID already belongs to " + e.getName()));
        repository.findByRfid(rfid).filter(e -> !e.getId().equals(excludeId))
            .ifPresent(e -> errors.put("rfid", "This card is already registered to " + e.getName()));
        if (!errors.isEmpty()) throw new DuplicateFieldException(errors);
    }
}
