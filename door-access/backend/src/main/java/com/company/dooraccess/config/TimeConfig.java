package com.company.dooraccess.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** The application clock (UTC). Services ask it for "now" instead of calling Instant.now() directly. */
@Configuration
public class TimeConfig {
    /** One shared UTC clock, so services never call the system time directly. */
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
