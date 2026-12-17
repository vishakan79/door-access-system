package com.company.dooraccess.seed;

import com.company.dooraccess.entity.AccessLog;
import com.company.dooraccess.entity.AccessResult;
import com.company.dooraccess.repository.AccessLogRepository;
import com.company.dooraccess.entity.AdminUser;
import com.company.dooraccess.repository.AdminUserRepository;
import com.company.dooraccess.config.AppProperties;
import com.company.dooraccess.entity.AccessStatus;
import com.company.dooraccess.entity.Employee;
import com.company.dooraccess.repository.EmployeeRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Runs once at start-up.
 * <ol>
 *   <li>Creates the first administrator from {@code app.admin.*} if that email has no account.</li>
 *   <li>If {@code app.seed.sample-data} is true and there are no employees, adds 12 sample employees
 *       and three days of access history. Never touches a database that already has employees.</li>
 * </ol>
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final AppProperties props;
    private final AdminUserRepository admins;
    private final EmployeeRepository employees;
    private final AccessLogRepository logs;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    public DataSeeder(AppProperties props, AdminUserRepository admins, EmployeeRepository employees,
                      AccessLogRepository logs, PasswordEncoder passwordEncoder, Clock clock) {
        this.props = props;
        this.admins = admins;
        this.employees = employees;
        this.logs = logs;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    /** Runs once at start-up: creates the admin account and, if enabled, sample data. */
    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAdmin();
        if (props.seed() != null && props.seed().sampleData() && employees.count() == 0) seedSampleData();
    }

    /** Creates the administrator from configuration when it does not exist yet. */
    private void seedAdmin() {
        String email = props.admin().email().trim().toLowerCase(Locale.ROOT);
        if (admins.findByEmail(email).isPresent()) return;
        admins.save(new AdminUser(email, passwordEncoder.encode(props.admin().password()), props.admin().name()));
        log.info("Created administrator {}", email);
        if ("admin123".equals(props.admin().password())) {
            log.warn("The administrator uses the demo password. Set APP_ADMIN_PASSWORD before going live.");
        }
    }

    /** name, department, device index, RFID seed, access */
    private record Sample(String name, String department, int device, int rfid, AccessStatus status) {}

    private static final String[][] DEVICES = {
        {"DEV-101", "Main Entrance"}, {"DEV-102", "Server Room"}, {"DEV-103", "Finance Wing"}, {"DEV-104", "Back Gate"}};

    private static final List<Sample> SAMPLES = List.of(
        new Sample("Arun Kumar", "Engineering", 0, 4821, AccessStatus.ALLOWED),
        new Sample("Priya Raman", "Human Resources", 0, 1937, AccessStatus.ALLOWED),
        new Sample("Karthik Subramanian", "Engineering", 1, 7254, AccessStatus.ALLOWED),
        new Sample("Divya Lakshmi", "Finance", 2, 3068, AccessStatus.ALLOWED),
        new Sample("Mohammed Irfan", "Operations", 3, 8812, AccessStatus.NOT_ALLOWED),
        new Sample("Sneha Iyer", "Design", 0, 5590, AccessStatus.ALLOWED),
        new Sample("Vignesh Babu", "Sales", 0, 2143, AccessStatus.NOT_ALLOWED),
        new Sample("Anitha Joseph", "Finance", 2, 6407, AccessStatus.ALLOWED),
        new Sample("Rahul Menon", "Engineering", 1, 9325, AccessStatus.ALLOWED),
        new Sample("Meena Sundaram", "Operations", 3, 4176, AccessStatus.ALLOWED),
        new Sample("Surya Prakash", "Sales", 0, 7089, AccessStatus.ALLOWED),
        new Sample("Nisha Fathima", "Design", 0, 1562, AccessStatus.NOT_ALLOWED));

    /** Adds 12 sample employees and 25 access records so the screens are not empty. */
    private void seedSampleData() {
        List<Employee> saved = employees.saveAll(java.util.stream.IntStream.range(0, SAMPLES.size()).mapToObj(i -> {
            Sample s = SAMPLES.get(i);
            String rfid = "RF-" + s.rfid() + "-" + ((s.rfid() * 7) % 9000 + 1000);
            return new Employee(s.name(), "EMP-" + (1001 + i), s.department(), rfid, DEVICES[s.device()][0], DEVICES[s.device()][1], s.status());
        }).toList());

        // Taps spread over the last three days; the result follows each employee's access status.
        int[] minutesAgo = {4, 12, 21, 33, 47, 58, 76, 95, 128, 170, 236, 305, 1290, 1318, 1352, 1397, 1436, 1480, 1555, 1610, 2730, 2766, 2810, 2875, 2940};
        Instant now = Instant.now(clock);
        for (int i = 0; i < minutesAgo.length; i++) {
            Employee e = saved.get((i * 5 + 1) % saved.size());
            boolean ok = e.isAllowed();
            logs.save(new AccessLog(e.getId(), e.getName(), e.getEmployeeId(), e.getRfid(), e.getDeviceId(), e.getDeviceName(),
                ok ? AccessResult.GRANTED : AccessResult.DENIED, ok ? "Access allowed" : "Access not allowed",
                now.minus(minutesAgo[i], ChronoUnit.MINUTES)));
        }
        log.info("Added {} sample employees and {} access records", saved.size(), minutesAgo.length);
    }
}
