package com.company.dooraccess.repository;

import com.company.dooraccess.entity.AdminUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/** Database access for administrator accounts. Emails are stored in lower case. */
public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {
    Optional<AdminUser> findByEmail(String email);
}
