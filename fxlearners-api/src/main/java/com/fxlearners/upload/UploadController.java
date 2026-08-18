package com.fxlearners.upload;

import com.fxlearners.common.exception.BadRequestException;
import com.fxlearners.common.response.ApiResponse;
import com.fxlearners.config.UploadProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

/** Accepts a screenshot image and returns a public URL to reference in a trade. */
@RestController
@RequestMapping("/api/uploads")
@RequiredArgsConstructor
public class UploadController {

    private final UploadProperties properties;

    @PostMapping
    public ApiResponse<Map<String, String>> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("No file uploaded");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        Path dir = Path.of(properties.getDirectory());
        Files.createDirectories(dir);

        String filename = UUID.randomUUID() + extension(file.getOriginalFilename(), contentType);
        file.transferTo(dir.resolve(filename).toAbsolutePath());

        String url = properties.getPublicPath() + "/" + filename;
        return ApiResponse.ok(Map.of("url", url), "Screenshot uploaded");
    }

    private String extension(String originalName, String contentType) {
        if (originalName != null && originalName.contains(".")) {
            String ext = originalName.substring(originalName.lastIndexOf('.')).toLowerCase();
            if (ext.matches("\\.[a-z0-9]{1,5}")) {
                return ext;
            }
        }
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }
}
