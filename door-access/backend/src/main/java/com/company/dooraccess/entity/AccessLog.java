package com.company.dooraccess.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * One access attempt: who tapped which door, when, and whether the door opened.
 * Name and employee code are copied at the time of the tap, so the history stays correct
 * even if the employee is renamed later. {@code employeeRef} is null for unknown cards.
 */
@Entity
@Table(name = "access_logs")
public class AccessLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_ref")
    private Long employeeRef;

    @Column(name = "employee_name", nullable = false, length = 120)
    private String employeeName;

    @Column(name = "employee_code", length = 40)
    private String employeeCode;

    @Column(nullable = false, length = 60)
    private String rfid;

    @Column(name = "device_id", nullable = false, length = 40)
    private String deviceId;

    @Column(name = "device_name", nullable = false, length = 80)
    private String deviceName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private AccessResult result;

    @Column(nullable = false, length = 120)
    private String reason;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    protected AccessLog() {
        // for JPA
    }

    public AccessLog(Long employeeRef, String employeeName, String employeeCode, String rfid, String deviceId,
                     String deviceName, AccessResult result, String reason, Instant occurredAt) {
        this.employeeRef = employeeRef;
        this.employeeName = employeeName;
        this.employeeCode = employeeCode;
        this.rfid = rfid;
        this.deviceId = deviceId;
        this.deviceName = deviceName;
        this.result = result;
        this.reason = reason;
        this.occurredAt = occurredAt;
    }

    public Long getId() { return id; }
    public Long getEmployeeRef() { return employeeRef; }
    public String getEmployeeName() { return employeeName; }
    public String getEmployeeCode() { return employeeCode; }
    public String getRfid() { return rfid; }
    public String getDeviceId() { return deviceId; }
    public String getDeviceName() { return deviceName; }
    public AccessResult getResult() { return result; }
    public String getReason() { return reason; }
    public Instant getOccurredAt() { return occurredAt; }
}
