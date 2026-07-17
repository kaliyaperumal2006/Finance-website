package com.finpilot.backend.controller;

import com.finpilot.backend.model.Goal;
import com.finpilot.backend.model.User;
import com.finpilot.backend.repository.GoalRepository;
import com.finpilot.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalController(GoalRepository goalRepository, UserRepository userRepository) {
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    @GetMapping
    public ResponseEntity<List<Goal>> getGoals(Principal principal) {
        User user = getAuthenticatedUser(principal);
        return ResponseEntity.ok(goalRepository.findByUserId(user.getId()));
    }

    @PostMapping
    public ResponseEntity<Goal> createGoal(Principal principal, @RequestBody Goal goal) {
        User user = getAuthenticatedUser(principal);
        goal.setUserId(user.getId());
        return ResponseEntity.ok(goalRepository.save(goal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(Principal principal, @PathVariable String id) {
        User user = getAuthenticatedUser(principal);
        Goal goal = goalRepository.findById(id).orElse(null);
        if (goal == null || !goal.getUserId().equals(user.getId())) {
            return ResponseEntity.notFound().build();
        }
        goalRepository.delete(goal);
        return ResponseEntity.noContent().build();
    }
}
