package com.company.dooraccess.config;

import com.company.dooraccess.entity.Employee;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** API documentation at /swagger-ui.html, with an Authorize button for the JWT. */
@Configuration
public class OpenApiConfig {

    /** Title and description shown on the Swagger page (/swagger-ui.html). */
    @Bean
    OpenAPI doorAccessOpenApi() {
        return new OpenAPI()
            .info(new Info()
                .title("Door Access API")
                .description("Employee Door Locking Access Management System: employees, door access permission, access history.")
                .version("1.0.0"))
            .components(new Components().addSecuritySchemes("bearer",
                new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
            .addSecurityItem(new SecurityRequirement().addList("bearer"));
    }
}
