package com.fxlearners.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

/** Serves uploaded screenshots from the local uploads directory. */
@Configuration
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final UploadProperties uploadProperties;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String absolute = Path.of(uploadProperties.getDirectory())
                .toAbsolutePath().toString().replace('\\', '/');
        if (!absolute.endsWith("/")) {
            absolute += "/";
        }
        registry.addResourceHandler(uploadProperties.getPublicPath() + "/**")
                .addResourceLocations("file:" + absolute);
    }
}
