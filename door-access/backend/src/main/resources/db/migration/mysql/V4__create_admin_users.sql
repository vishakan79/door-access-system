-- Administrators who can sign in to the console. Passwords are stored as BCrypt hashes.
CREATE TABLE admin_users (
    id             BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email          VARCHAR(160) NOT NULL,
    password_hash  VARCHAR(100) NOT NULL,
    full_name      VARCHAR(120) NOT NULL,
    created_at     DATETIME(6) NOT NULL,
    CONSTRAINT uk_admin_users_email UNIQUE (email)
);
