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
@Document(collection = "investments")
public class Investment {
    @Id
    private String id;

    @Indexed
    private String userId;

    private String assetType; // Stocks, Mutual Funds, SIP, Gold, Silver, Cryptocurrency, Fixed Deposit, Real Estate

    private String name;

    private double buyPrice;

    private double quantity;

    private double currentPrice;

    private Instant date;
}
