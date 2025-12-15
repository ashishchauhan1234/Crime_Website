package com.crime.service;

import com.crime.model.Crime;
import com.crime.repository.CrimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CrimeService {

    @Autowired
    private CrimeRepository crimeRepository;

    public List<Crime> getAllCrimes() {
        return crimeRepository.findAll();
    }

    public Crime createCrime(Crime crime) {
        crime.setCaseId("CASE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        crime.setDateTime(LocalDateTime.now());
        crime.setStatus("pending");
        return crimeRepository.save(crime);
    }

    public Crime updateCrime(Crime updated) {
        Crime existing = crimeRepository.findById(updated.getId())
                .orElseThrow(() -> new RuntimeException("Crime not found"));

        existing.setType(updated.getType());
        existing.setLocation(updated.getLocation());
        existing.setDateTime(updated.getDateTime());
        existing.setStatus(updated.getStatus());
        existing.setDescription(updated.getDescription());

        return crimeRepository.save(existing);
    }

    public void deleteCrime(Long id) {
        crimeRepository.deleteById(id);
    }

    public Crime getCrime(Long id) {
        return crimeRepository.findById(id).orElse(null);
    }

    public List<Crime> filterByStatus(String status) {
        return crimeRepository.findByStatus(status);
    }
    public List<Crime> getAssignedCrimes(String officerEmail) {
        return crimeRepository.findByAssignedOfficerEmail(officerEmail);
    }
    public Crime assignOfficer(Long crimeId, String officerEmail) {
        Crime crime = crimeRepository.findById(crimeId)
                .orElseThrow(() -> new RuntimeException("Crime not found"));

        crime.setAssignedOfficerEmail(officerEmail);
        crime.setAssignedDate(LocalDateTime.now());
        crime.setStatus("investigating");

        return crimeRepository.save(crime);
    }
}
