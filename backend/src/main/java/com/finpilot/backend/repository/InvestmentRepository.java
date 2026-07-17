package com.finpilot.backend.repository;

import com.finpilot.backend.model.Investment;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface InvestmentRepository extends MongoRepository<Investment, String> {
    List<Investment> findByUserId(String userId);
}
