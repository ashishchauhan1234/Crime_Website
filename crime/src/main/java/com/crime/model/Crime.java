package com.crime.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;
@Entity
@Table(name = "crimes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Crime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String caseId = "CASE-" + UUID.randomUUID().toString().substring(0, 8);

    private String type;
    private String location;

    private LocalDateTime dateTime;

    @Column(length = 2000)
    private String description;

    private String status; // pending, investigating, solved

    private String reporter;

    private String assignedOfficerEmail;
    private LocalDateTime assignedDate;

    private LocalDateTime createdAt;
}
