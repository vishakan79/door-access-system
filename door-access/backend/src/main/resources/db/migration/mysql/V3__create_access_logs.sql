-- One row per card tap. Employee details are copied so history stays readable
-- even if an employee record changes later.
CREATE TABLE access_logs (
    id             BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    employee_ref   BIGINT NULL,
    employee_name  VARCHAR(120) NOT NULL,
    employee_code  VARCHAR(40)  NULL,
    rfid           VARCHAR(60)  NOT NULL,
    device_id      VARCHAR(40)  NOT NULL,
    device_name    VARCHAR(80)  NOT NULL,
    result         VARCHAR(10)  NOT NULL,
    reason         VARCHAR(120) NOT NULL,
    occurred_at    DATETIME(6) NOT NULL,
    CONSTRAINT fk_access_logs_employee FOREIGN KEY (employee_ref) REFERENCES employees (id) ON DELETE SET NULL
);
CREATE INDEX idx_access_logs_occurred_at ON access_logs (occurred_at);
CREATE INDEX idx_access_logs_result ON access_logs (result);
