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
@Document(collection = "loans")
public class Loan {
    @Id
    private String id;

    @Indexed
    private String userId;

    private String loanType; // Personal Loan, Home Loan, Car Loan, Gold Loan, Education Loan

    private double principalAmount;

    private double interestRate; // Annual % (e.g. 8.5)

    private int tenureMonths;

    private double emi;

    private double remainingBalance;

    private Instant startDate;
}
