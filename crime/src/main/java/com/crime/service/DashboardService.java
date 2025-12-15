package com.crime.service;

import com.crime.dto.DashboardStatsResponse;
import com.crime.repository.CrimeRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final CrimeRepository crimeRepository;

    public DashboardService(CrimeRepository crimeRepository) {
        this.crimeRepository = crimeRepository;
    }

    public DashboardStatsResponse getStats() {

        long total = crimeRepository.count();
        long pending = crimeRepository.countByStatus("pending");
        long investigating = crimeRepository.countByStatus("investigating");
        long solved = crimeRepository.countByStatus("solved");

        return new DashboardStatsResponse(
                total,
                pending,
                investigating,
                solved
        );
    }
}
