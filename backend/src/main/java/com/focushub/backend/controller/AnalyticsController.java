package com.focushub.backend.controller;

import com.focushub.backend.dto.analytics.AnalyticsResponse;
import com.focushub.backend.common.SecurityUtils;
import com.focushub.backend.service.AnalyticsService;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/user")
    public AnalyticsResponse userAnalytics() {
        return analyticsService.userAnalytics(SecurityUtils.currentUserId());
    }

    @GetMapping("/room")
    public AnalyticsResponse roomAnalytics(@RequestParam UUID roomId) {
        return analyticsService.roomAnalytics(roomId);
    }
}
