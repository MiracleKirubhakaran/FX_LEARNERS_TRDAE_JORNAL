package com.fxlearners.analytics;

import com.fxlearners.analytics.dto.AnalyticsSummary;
import com.fxlearners.common.response.ApiResponse;
import com.fxlearners.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    public ApiResponse<AnalyticsSummary> summary(@RequestParam(required = false) String accountId) {
        return ApiResponse.ok(analyticsService.summary(SecurityUtils.currentUserId(), accountId));
    }
}
