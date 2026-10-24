package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.entity.Income;
import com.aifinancialadvisor.backend.service.IncomeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/income")
@CrossOrigin(origins = "http://localhost:5173")
public class IncomeController {

    private final IncomeService incomeService;

    public IncomeController(IncomeService incomeService) {
        this.incomeService = incomeService;
    }

    @GetMapping
    public List<Income> getAllIncome(
            @RequestParam Long userId) {

        return incomeService.getAllIncome(userId);
    }

    @PostMapping
    public Income addIncome(
            @RequestParam Long userId,
            @RequestBody Income income) {

        return incomeService.addIncome(userId, income);
    }

    @PutMapping("/{id}")
    public Income updateIncome(
            @RequestParam Long userId,
            @PathVariable Long id,
            @RequestBody Income income) {

        return incomeService.updateIncome(
                userId,
                id,
                income
        );
    }

    @DeleteMapping("/{id}")
    public String deleteIncome(
            @RequestParam Long userId,
            @PathVariable Long id) {

        incomeService.deleteIncome(userId, id);

        return "Income deleted successfully";
    }
}