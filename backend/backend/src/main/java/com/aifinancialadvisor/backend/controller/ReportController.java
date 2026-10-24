package com.aifinancialadvisor.backend.controller;

import com.aifinancialadvisor.backend.entity.Expense;
import com.aifinancialadvisor.backend.entity.Income;
import com.aifinancialadvisor.backend.repository.ExpenseRepository;
import com.aifinancialadvisor.backend.repository.IncomeRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;

    public ReportController(
            IncomeRepository incomeRepository,
            ExpenseRepository expenseRepository) {

        this.incomeRepository = incomeRepository;
        this.expenseRepository = expenseRepository;
    }

    @GetMapping("/income")
    public List<Income> getIncomeReport() {
        return incomeRepository.findAll();
    }

    @GetMapping("/expenses")
    public List<Expense> getExpenseReport() {
        return expenseRepository.findAll();
    }
}