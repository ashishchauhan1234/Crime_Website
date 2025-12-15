package com.crime.controller;

import com.crime.dto.DashboardStatsResponse;
import com.crime.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','OFFICER','ADMIN')")
    public DashboardStatsResponse getDashboardStats() {
        return dashboardService.getStats();
    }
}
