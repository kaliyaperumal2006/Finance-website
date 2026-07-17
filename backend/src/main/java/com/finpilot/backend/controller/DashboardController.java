package com.finpilot.backend.controller;

import com.finpilot.backend.model.*;
import com.finpilot.backend.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepository;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final InvestmentRepository investmentRepository;
    private final LoanRepository loanRepository;

    public DashboardController(UserRepository userRepository,
                               IncomeRepository incomeRepository,
                               ExpenseRepository expenseRepository,
                               InvestmentRepository investmentRepository,
                               LoanRepository loanRepository) {
        this.userRepository = userRepository;
        this.incomeRepository = incomeRepository;
        this.expenseRepository = expenseRepository;
        this.investmentRepository = investmentRepository;
        this.loanRepository = loanRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping("/summary")
    public ResponseEntity<?> getSummary(Principal principal) {
        User user = getAuthenticatedUser(principal);
        String userId = user.getId();

        List<Income> incomes = incomeRepository.findByUserId(userId);
        List<Expense> expenses = expenseRepository.findByUserId(userId);
        List<Investment> investments = investmentRepository.findByUserId(userId);
        List<Loan> loans = loanRepository.findByUserId(userId);

        // Sum overall values
        double totalIncome = incomes.stream().mapToDouble(Income::getAmount).sum();
        double totalExpense = expenses.stream().mapToDouble(Expense::getAmount).sum();
        double totalBalance = totalIncome - totalExpense;

        // Current month limits
        ZonedDateTime now = ZonedDateTime.now(ZoneId.systemDefault());
        int currentMonth = now.getMonthValue();
        int currentYear = now.getYear();

        double monthlyIncome = incomes.stream()
                .filter(i -> {
                    ZonedDateTime date = i.getDate().atZone(ZoneId.systemDefault());
                    return date.getMonthValue() == currentMonth && date.getYear() == currentYear;
                })
                .mapToDouble(Income::getAmount)
                .sum();

        double monthlyExpense = expenses.stream()
                .filter(e -> {
                    ZonedDateTime date = e.getDate().atZone(ZoneId.systemDefault());
                    return date.getMonthValue() == currentMonth && date.getYear() == currentYear;
                })
                .mapToDouble(Expense::getAmount)
                .sum();

        double savings = monthlyIncome - monthlyExpense;

        double investmentValue = investments.stream()
                .mapToDouble(i -> i.getQuantity() * i.getCurrentPrice())
                .sum();

        double loanBalance = loans.stream()
                .mapToDouble(Loan::getRemainingBalance)
                .sum();

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalBalance", totalBalance);
        summary.put("monthlyIncome", monthlyIncome);
        summary.put("monthlyExpense", monthlyExpense);
        summary.put("savings", savings);
        summary.put("investmentValue", investmentValue);
        summary.put("loanBalance", loanBalance);

        return ResponseEntity.ok(summary);
    }
}
