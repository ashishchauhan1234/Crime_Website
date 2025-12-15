package com.crime.repository;

import com.crime.model.Crime;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CrimeRepository extends JpaRepository<Crime, Long> {
    List<Crime> findByStatus(String status);
    long countByStatus(String status);
    List<Crime> findByAssignedOfficerEmail(String email);
}
