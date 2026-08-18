package com.fxlearners.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Binds {@code app.uploads.*} — where trade screenshots are stored and served from. */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.uploads")
public class UploadProperties {

    /** Local directory for uploaded images. */
    private String directory = "./data/uploads";

    /** Public URL prefix these files are served under. */
    private String publicPath = "/uploads";
}
