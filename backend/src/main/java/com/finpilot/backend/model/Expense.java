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
@Document(collection = "expenses")
public class Expense {
    @Id
    private String id;

    @Indexed
    private String userId;

    private String category; // Food, Travel, Fuel, Shopping, Rent, Bills, Medical, Education, Entertainment

    private double amount;

    private Instant date;

    private String description;
}
