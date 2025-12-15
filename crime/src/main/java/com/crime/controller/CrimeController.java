package com.crime.controller;

import com.crime.dto.AssignOfficerRequest;
import com.crime.model.Crime;
import com.crime.model.User;
import com.crime.service.CrimeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/crimes")
public class CrimeController {

    @Autowired
    private CrimeService crimeService;

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','OFFICER','ADMIN')")
    public List<Crime> getAllCrimes() {
        return crimeService.getAllCrimes();
    }

    @GetMapping("/{id}")
    public Crime getCrime(@PathVariable Long id) {
        return crimeService.getCrime(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public Crime createCrime(@RequestBody Crime crime,
                             @AuthenticationPrincipal User user) {
        crime.setReporter(user.getEmail());
        return crimeService.createCrime(crime);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('OFFICER','ADMIN')")
    public Crime updateCrime(@PathVariable Long id, @RequestBody Crime crime) {
        crime.setId(id);
        return crimeService.updateCrime(crime);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCrime(@PathVariable Long id) {
        crimeService.deleteCrime(id);
        return ResponseEntity.ok("Crime deleted successfully");
    }

    @GetMapping("/status/{status}")
    public List<Crime> filterByStatus(@PathVariable String status) {
        return crimeService.filterByStatus(status);
    }
    @GetMapping("/assigned")
    @PreAuthorize("hasRole('OFFICER')")
    public List<Crime> getAssignedCrimes(Authentication auth) {
        return crimeService.getAssignedCrimes(auth.getName());
    }

    // ADMIN: assign officer
    @PutMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public Crime assignOfficer(@PathVariable Long id,
                               @RequestBody AssignOfficerRequest request) {
        return crimeService.assignOfficer(id, request.getOfficerEmail());
    }
}
