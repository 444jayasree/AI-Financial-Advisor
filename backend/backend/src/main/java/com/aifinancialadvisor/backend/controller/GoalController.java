package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.entity.Goal;
import com.aifinancialadvisor.backend.service.GoalService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@CrossOrigin(origins = "http://localhost:5173")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping
    public List<Goal> getAllGoals(
            @RequestParam Long userId) {

        return goalService.getAllGoals(userId);
    }

    @PostMapping
    public Goal addGoal(
            @RequestParam Long userId,
            @RequestBody Goal goal) {

        return goalService.addGoal(userId, goal);
    }

    @PutMapping("/{id}")
    public Goal updateGoal(
            @RequestParam Long userId,
            @PathVariable Long id,
            @RequestBody Goal goal) {

        return goalService.updateGoal(
                userId,
                id,
                goal
        );
    }

    @DeleteMapping("/{id}")
    public String deleteGoal(
            @RequestParam Long userId,
            @PathVariable Long id) {

        goalService.deleteGoal(userId, id);

        return "Goal deleted successfully";
    }
}