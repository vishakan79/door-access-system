package com.company.dooraccess.service;

import com.company.dooraccess.entity.AdminUser;
import com.company.dooraccess.config.AppProperties;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/** Issues signed JWTs. Subject = admin email; claim "name" = display name; expiry from app.jwt.expiry-minutes. */
@Service
public class JwtTokenService {

    private final JwtEncoder encoder;
    private final AppProperties props;
    private final Clock clock;

    public JwtTokenService(JwtEncoder encoder, AppProperties props, Clock clock) {
        this.encoder = encoder;
        this.props = props;
        this.clock = clock;
    }

    public record IssuedToken(String value, Instant expiresAt) {}

    /** Creates a signed JWT for the admin with an expiry time. */
    public IssuedToken issue(AdminUser admin) {
        Instant now = Instant.now(clock);
        Instant expires = now.plus(props.jwt().expiryMinutes(), ChronoUnit.MINUTES);
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("door-access")
            .subject(admin.getEmail())
            .claim("name", admin.getFullName())
            .claim("role", "ADMIN")
            .issuedAt(now)
            .expiresAt(expires)
            .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return new IssuedToken(encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue(), expires);
    }
}
