package com.company.dooraccess.repository;

import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.entity.Employee;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

/** Database access for employees. Filtering for the list page uses {@link EmployeeSpecifications}. */
public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {

    Optional<Employee> findByEmployeeId(String employeeId);

    Optional<Employee> findByRfid(String rfid);

    long countByAccessStatus(AccessStatus status);

    /** Number of employees per department, largest first (dashboard chart). */
    @Query("select e.department as name, count(e) as total from Employee e group by e.department order by count(e) desc, e.department")
    List<NameCount> countByDepartment();

    /** Sorted distinct department names (filter dropdowns). */
    @Query("select distinct e.department from Employee e order by e.department")
    List<String> findDepartments();

    /** Projection: a label and a number. */
    interface NameCount {
        String getName();
        long getTotal();
    }
}
