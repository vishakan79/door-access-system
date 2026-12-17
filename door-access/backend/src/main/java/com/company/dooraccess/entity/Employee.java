package com.company.dooraccess.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;

/**
 * An employee from the attendance system plus the new door access status.
 * {@code employeeId} and {@code rfid} are unique and stored in upper case, so
 * "emp-1004" and "EMP-1004" count as the same value.
 */
@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "employee_id", nullable = false, unique = true, length = 40)
    private String employeeId;

    @Column(nullable = false, length = 80)
    private String department;

    @Column(nullable = false, unique = true, length = 60)
    private String rfid;

    @Column(name = "device_id", nullable = false, length = 40)
    private String deviceId;

    @Column(name = "device_name", nullable = false, length = 80)
    private String deviceName;

    @Enumerated(EnumType.STRING)
    @Column(name = "access_status", nullable = false, length = 20)
    private AccessStatus accessStatus = AccessStatus.ALLOWED;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /** Optimistic lock: two admins saving the same employee at once cannot overwrite each other silently. */
    @Version
    private long version;

    protected Employee() {
        // for JPA
    }

    public Employee(String name, String employeeId, String department, String rfid,
                    String deviceId, String deviceName, AccessStatus accessStatus) {
        this.name = name;
        this.employeeId = employeeId;
        this.department = department;
        this.rfid = rfid;
        this.deviceId = deviceId;
        this.deviceName = deviceName;
        this.accessStatus = accessStatus;
    }

    /** Stamps the creation and update time before the first save. */
    @PrePersist
    void onCreate() {
        createdAt = updatedAt = Instant.now();
    }

    /** Refreshes the update time before every update. */
    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    /** True when the employee may open doors. */
    public boolean isAllowed() {
        return accessStatus == AccessStatus.ALLOWED;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getRfid() { return rfid; }
    public void setRfid(String rfid) { this.rfid = rfid; }
    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }
    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }
    public AccessStatus getAccessStatus() { return accessStatus; }
    public void setAccessStatus(AccessStatus accessStatus) { this.accessStatus = accessStatus; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public long getVersion() { return version; }
}
