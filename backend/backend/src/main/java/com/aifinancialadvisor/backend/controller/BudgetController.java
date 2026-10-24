package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.entity.Budget;
import com.aifinancialadvisor.backend.service.BudgetService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budget")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public List<Budget> getAllBudgets(
            @RequestParam Long userId) {

        return budgetService.getAllBudgets(userId);
    }

    @PostMapping
    public Budget addBudget(
            @RequestParam Long userId,
            @RequestBody Budget budget) {

        return budgetService.addBudget(userId, budget);
    }

    @PutMapping("/{id}")
    public Budget updateBudget(
            @RequestParam Long userId,
            @PathVariable Long id,
            @RequestBody Budget budget) {

        return budgetService.updateBudget(
                userId,
                id,
                budget
        );
    }

    @DeleteMapping("/{id}")
    public String deleteBudget(
            @RequestParam Long userId,
            @PathVariable Long id) {

        budgetService.deleteBudget(userId, id);

        return "Budget deleted successfully";
    }
}