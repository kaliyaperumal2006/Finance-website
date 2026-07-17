package com.finpilot.backend.controller;

import com.finpilot.backend.model.Income;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.IncomeRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/incomes")
public class IncomeController {

    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;

    public IncomeController(IncomeRepository incomeRepository, UserRepository userRepository) {
        this.incomeRepository = incomeRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Income>> getIncomes(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(incomeRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Income> createIncome(Principal principal, @RequestBody Income income) {
        User user = getAuthenticatedUser(principal);
        income.setUserId(user.getId());
        if (income.getDate() == null) {
            income.setDate(Instant.now());
        }
        return ResponseEntity.ok(incomeRepository.save(income));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIncome(Principal principal, @PathVariable String id) {
        User user = getAuthenticatedUser(principal);
        Income income = incomeRepository.findById(id).orElse(null);
        if (income == null || !income.getUserId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        incomeRepository.delete(income);
        return ResponseEntity.noContent().build();
    }
}
