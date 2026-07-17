package com.finpilot.backend.controller;

import com.finpilot.backend.model.Expense;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.ExpenseRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseController(ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Expense>> getExpenses(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(expenseRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Expense> createExpense(Principal principal, @RequestBody Expense expense) {
        User user = getAuthenticatedUser(principal);
        expense.setUserId(user.getId());
        if (expense.getDate() == null) {
            expense.setDate(Instant.now());
        }
        return ResponseEntity.ok(expenseRepository.save(expense));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(Principal principal, @PathVariable String id) {
        User user = getAuthenticatedUser(principal);
        Expense expense = expenseRepository.findById(id).orElse(null);
        if (expense == null || !expense.getUserId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        expenseRepository.delete(expense);
        return ResponseEntity.noContent().build();
    }
}
