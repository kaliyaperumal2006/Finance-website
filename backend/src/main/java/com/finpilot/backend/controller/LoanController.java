package com.finpilot.backend.controller;

import com.finpilot.backend.model.Loan;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.LoanRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanRepository loanRepository;
    private final UserRepository userRepository;

    public LoanController(LoanRepository loanRepository, UserRepository userRepository) {
        this.loanRepository = loanRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Loan>> getLoans(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(loanRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Loan> createLoan(Principal principal, @RequestBody Loan loan) {
        User user = getAuthenticatedUser(principal);
        loan.setUserId(user.getId());
        if (loan.getStartDate() == null) {
            loan.setStartDate(Instant.now());
        }

        // Calculate EMI automatically if principal, interest, and tenure are present
        double P = loan.getPrincipalAmount();
        double R = loan.getInterestRate();
        int n = loan.getTenureMonths();
        if (n > 0 && R > 0 && P > 0) {
            double r = R / 12 / 100;
            double emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
            loan.setEmi(Math.round(emi * 100.0) / 100.0);
        }

        if (loan.getRemainingBalance() == 0) {
            loan.setRemainingBalance(P);
        }

        return ResponseEntity.ok(loanRepository.save(loan));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLoan(Principal principal, @PathVariable String id) {
        User user = getAuthenticatedUser(principal);
        Loan loan = loanRepository.findById(id).orElse(null);
        if (loan == null || !loan.getUserId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        loanRepository.delete(loan);
        return ResponseEntity.noContent().build();
    }
}
