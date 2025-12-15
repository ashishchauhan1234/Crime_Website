package com.crime.service;

import com.crime.model.Evidence;
import com.crime.repository.EvidenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import static com.crime.config.FileStorageConfig.UPLOAD_DIR;

@Service
public class EvidenceService {

    private final EvidenceRepository evidenceRepository;

    public EvidenceService(EvidenceRepository evidenceRepository) {
        this.evidenceRepository = evidenceRepository;
    }

    public Evidence upload(Long crimeId, MultipartFile file) throws Exception {

        Files.createDirectories(UPLOAD_DIR);

        String uniqueName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = UPLOAD_DIR.resolve(uniqueName);
        Files.write(filePath, file.getBytes());

        Evidence evidence = new Evidence();
        evidence.setCrimeId(crimeId);
        evidence.setFileName(uniqueName);
        evidence.setFileType(file.getContentType());
        evidence.setFilePath(filePath.toString());

        return evidenceRepository.save(evidence);
    }

    public List<Evidence> getEvidence(Long crimeId) {
        return evidenceRepository.findByCrimeId(crimeId);
    }
}
