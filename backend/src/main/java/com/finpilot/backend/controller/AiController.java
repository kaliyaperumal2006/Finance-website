package com.finpilot.backend.controller;

import com.finpilot.backend.model.Expense;
import com.finpilot.backend.model.Income;
import com.finpilot.backend.model.Investment;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.ExpenseRepository;
import com.finpilot.backend.repository.IncomeRepository;
import com.finpilot.backend.repository.InvestmentRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.security.Principal;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final UserRepository userRepository;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final InvestmentRepository investmentRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String AI_SERVICE_URL = "http://localhost:8000";

    public AiController(UserRepository userRepository,
                        IncomeRepository incomeRepository,
                        ExpenseRepository expenseRepository,
                        InvestmentRepository investmentRepository) {
        this.userRepository = userRepository;
        this.incomeRepository = incomeRepository;
        this.expenseRepository = expenseRepository;
        this.investmentRepository = investmentRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping("/predict")
    public ResponseEntity<?> predictExpense(Principal principal) {
        User user = getAuthenticatedUser(principal);
        List<Expense> expenses = expenseRepository.findByUserId(user.getId());

        // Extract historical expense amounts
        List<Double> historicalAmounts = expenses.stream()
                .map(Expense::getAmount)
                .collect(Collectors.toList());

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("historical_expenses", historicalAmounts);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    AI_SERVICE_URL + "/predict",
                    requestBody,
                    Map.class
            );
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            // Fallback if AI service is not running
            double avg = historicalAmounts.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("predicted_expense", Math.round(avg * 100.0) / 100.0);
            fallback.put("source", "Spring Boot Fallback (AI Service Offline)");
            return ResponseEntity.ok(fallback);
        }
    }

    @GetMapping("/advice")
    public ResponseEntity<?> getAdvice(Principal principal) {
        User user = getAuthenticatedUser(principal);
        String userId = user.getId();

        List<Income> incomes = incomeRepository.findByUserId(userId);
        List<Expense> expenses = expenseRepository.findByUserId(userId);
        List<Investment> investments = investmentRepository.findByUserId(userId);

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

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("income", monthlyIncome);
        requestBody.put("expense", monthlyExpense);
        requestBody.put("savings", savings);
        requestBody.put("investments", investments);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    AI_SERVICE_URL + "/advice",
                    requestBody,
                    Map.class
            );
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            // Fallback logic
            double savingsRate = monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0;
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("savings_rate", Math.round(savingsRate * 100.0) / 100.0);
            fallback.put("recommended_savings_amount", Math.round((monthlyIncome * 0.20) * 100.0) / 100.0);
            fallback.put("advice", List.of(
                    "Try saving at least 20% of your income.",
                    "Establish an emergency fund equivalent to 6 months of expenses.",
                    "Review discretionary shopping categories to build up reserve cash."
            ));
            fallback.put("estimated_wealth_10_years", Math.round(savings * 120 * 1.5)); // simple estimate
            
            // Build fallback investment advice
            fallback.put("buy_recommendations", List.of(
                    Map.of("asset", "Nifty 50 Index Fund", "type", "Mutual Funds", "reason", "Provides broad market exposure with low expense ratio. Highly recommended for monthly SIP."),
                    Map.of("asset", "Digital Gold (24K)", "type", "Gold", "reason", "Excellent hedge against inflation. Consider allocating 5-10% of savings.")
            ));
            fallback.put("sell_recommendations", List.of(
                    Map.of("asset", "Cryptocurrency (high risk assets)", "type", "Cryptocurrency", "reason", "Highly volatile. Consider booking profits to protect your capital.")
            ));

            fallback.put("source", "Spring Boot Fallback (AI Service Offline)");
            return ResponseEntity.ok(fallback);
        }
    }
}
