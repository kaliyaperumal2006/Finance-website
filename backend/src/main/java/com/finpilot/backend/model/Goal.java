package com.finpilot.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "goals")
public class Goal {
    @Id
    private String id;

    @Indexed
    private String userId;

    private String name; // e.g. Buy Laptop

    private double targetAmount;

    private double currentAmount;

    private Instant deadline;
}
