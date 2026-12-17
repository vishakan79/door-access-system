-- Mirrors the employee table of the existing attendance system:
-- ID, Employee Name, Employee ID, Department, RFID, Device ID, Device Name.
-- Punch-in and punch-out tables of the attendance system are not touched by this application.
CREATE TABLE employees (
    id           BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    employee_id  VARCHAR(40)  NOT NULL,
    department   VARCHAR(80)  NOT NULL,
    rfid         VARCHAR(60)  NOT NULL,
    device_id    VARCHAR(40)  NOT NULL,
    device_name  VARCHAR(80)  NOT NULL,
    created_at   DATETIME(6) NOT NULL,
    updated_at   DATETIME(6) NOT NULL,
    version      BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_employees_employee_id UNIQUE (employee_id),
    CONSTRAINT uk_employees_rfid UNIQUE (rfid)
);
CREATE INDEX idx_employees_department ON employees (department);
