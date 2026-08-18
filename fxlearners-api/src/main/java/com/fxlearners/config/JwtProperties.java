package com.fxlearners.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Binds {@code app.jwt.*} settings from application.yml. */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.jwt")
public class JwtProperties {

    /** Base64-encoded HMAC signing secret. */
    private String secret;

    /** Access-token lifetime in milliseconds (default 24h). */
    private long expirationMs = 86_400_000L;
}
