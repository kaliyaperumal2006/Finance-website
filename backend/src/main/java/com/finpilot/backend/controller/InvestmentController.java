package com.finpilot.backend.controller;

import com.finpilot.backend.model.Investment;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.InvestmentRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/investments")
public class InvestmentController {

    private final InvestmentRepository investmentRepository;
    private final UserRepository userRepository;

    public InvestmentController(InvestmentRepository investmentRepository, UserRepository userRepository) {
        this.investmentRepository = investmentRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Investment>> getInvestments(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(investmentRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Investment> createInvestment(Principal principal, @RequestBody Investment investment) {
        User user = getAuthenticatedUser(principal);
        investment.setUserId(user.getId());
        if (investment.getDate() == null) {
            investment.setDate(Instant.now());
        }
        return ResponseEntity.ok(investmentRepository.save(investment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteInvestment(Principal principal, @PathVariable String id) {
        User user = getAuthenticatedUser(principal);
        Investment investment = investmentRepository.findById(id).orElse(null);
        if (investment == null || !investment.getUserId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        investmentRepository.delete(investment);
        return ResponseEntity.noContent().build();
    }
}
