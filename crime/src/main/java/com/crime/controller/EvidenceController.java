package com.crime.controller;

import com.crime.model.Evidence;
import com.crime.service.EvidenceService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/evidence")
public class EvidenceController {

    private final EvidenceService evidenceService;

    public EvidenceController(EvidenceService evidenceService) {
        this.evidenceService = evidenceService;
    }

    @PostMapping("/{crimeId}")
    @PreAuthorize("hasAnyRole('OFFICER','ADMIN')")
    public Evidence uploadEvidence(@PathVariable Long crimeId,
                                   @RequestParam("file") MultipartFile file) throws Exception {
        return evidenceService.upload(crimeId, file);
    }

    @GetMapping("/{crimeId}")
    @PreAuthorize("hasAnyRole('USER','OFFICER','ADMIN')")
    public List<Evidence> getEvidence(@PathVariable Long crimeId) {
        return evidenceService.getEvidence(crimeId);
    }

    @GetMapping("/file/{filename}")
    @PreAuthorize("hasAnyRole('USER','OFFICER','ADMIN')")
    public Resource download(@PathVariable String filename) throws Exception {
        Path filePath = Path.of("uploads").resolve(filename);
        return new UrlResource(filePath.toUri());
    }
}
