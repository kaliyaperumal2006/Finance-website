package com.finpilot.backend.repository;

import com.finpilot.backend.model.Loan;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface LoanRepository extends MongoRepository<Loan, String> {
    List<Loan> findByUserId(String userId);
}
