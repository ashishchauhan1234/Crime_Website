package com.crime.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DashboardStatsResponse {

    private long totalCases;
    private long pending;
    private long investigating;
    private long solved;
}
