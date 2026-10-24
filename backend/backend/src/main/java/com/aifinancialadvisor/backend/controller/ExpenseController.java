package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.entity.Expense;
import com.aifinancialadvisor.backend.service.ExpenseService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @GetMapping
    public List<Expense> getAllExpenses(
            @RequestParam Long userId) {

        return expenseService.getAllExpenses(userId);
    }

    @PostMapping
    public Expense addExpense(
            @RequestParam Long userId,
            @RequestBody Expense expense) {

        return expenseService.addExpense(userId, expense);
    }

    @PutMapping("/{id}")
    public Expense updateExpense(
            @RequestParam Long userId,
            @PathVariable Long id,
            @RequestBody Expense expense) {

        return expenseService.updateExpense(
                userId,
                id,
                expense
        );
    }

    @DeleteMapping("/{id}")
    public String deleteExpense(
            @RequestParam Long userId,
            @PathVariable Long id) {

        expenseService.deleteExpense(userId, id);

        return "Expense deleted successfully";
    }
}