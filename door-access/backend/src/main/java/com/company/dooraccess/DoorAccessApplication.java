package com.company.dooraccess;

import com.company.dooraccess.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

/**
 * Entry point of the Door Access backend.
 *
 * <p>Code is organised by feature (auth, employee, access, dashboard, device), and every
 * feature is split into the usual layers: controller (HTTP), service (business rules),
 * repository (database), entity (table mapping), dto (request and response shapes) and mapper.
 */
@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class DoorAccessApplication {

    /** Starts the Spring Boot application (embedded Tomcat on port 8080). */
    public static void main(String[] args) {
        SpringApplication.run(DoorAccessApplication.class, args);
    }
}
