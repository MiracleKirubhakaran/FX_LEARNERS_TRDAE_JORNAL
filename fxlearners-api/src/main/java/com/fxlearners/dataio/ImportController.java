package com.fxlearners.dataio;

import com.fxlearners.common.response.ApiResponse;
import com.fxlearners.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/trades")
@RequiredArgsConstructor
public class ImportController {

    private final ImportService importService;

    @PostMapping("/import")
    public ApiResponse<Map<String, Integer>> importCsv(
            @RequestParam("accountId") String accountId,
            @RequestParam("file") MultipartFile file) {
        int count = importService.importCsv(SecurityUtils.currentUserId(), accountId, file);
        return ApiResponse.ok(Map.of("imported", count), count + " trades imported");
    }
}
