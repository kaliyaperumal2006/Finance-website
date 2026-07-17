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
@Document(collection = "incomes")
public class Income {
    @Id
    private String id;

    @Indexed
    private String userId;

    private String source; // Salary, Freelance, Business, Bonus, Interest, Rental Income

    private double amount;

    private Instant date;

    private String description;
}
