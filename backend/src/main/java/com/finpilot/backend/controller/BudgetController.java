package com.finpilot.backend.controller;

import com.finpilot.backend.model.Budget;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.BudgetRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    public BudgetController(BudgetRepository budgetRepository, UserRepository userRepository) {
        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Budget>> getBudgets(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(budgetRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Budget> saveBudget(Principal principal, @RequestBody Budget budget) {
        User user = getAuthenticatedUser(principal);
        budget.setUserId(user.getId());

        // Check if budget for category already exists and update it, otherwise create new
        Optional<Budget> existing = budgetRepository.findByUserIdAndCategory(user.getId(), budget.getCategory());
        if (existing.isPresent()) {
            Budget budgetToUpdate = existing.get();
            budgetToUpdate.setLimitAmount(budget.getLimitAmount());
            return ResponseEntity.ok(budgetRepository.save(budgetToUpdate));
        }

        return ResponseEntity.ok(budgetRepository.save(budget));
    }
}
