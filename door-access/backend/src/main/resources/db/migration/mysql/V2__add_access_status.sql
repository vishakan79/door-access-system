-- New field for the door locking system: ALLOWED or NOT_ALLOWED.
ALTER TABLE employees ADD COLUMN access_status VARCHAR(20) NOT NULL DEFAULT 'ALLOWED';
CREATE INDEX idx_employees_access_status ON employees (access_status);
