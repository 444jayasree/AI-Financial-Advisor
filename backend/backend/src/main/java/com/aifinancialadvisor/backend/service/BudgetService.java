package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.Budget;
import com.aifinancialadvisor.backend.entity.User;
import com.aifinancialadvisor.backend.repository.BudgetRepository;
import com.aifinancialadvisor.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            UserRepository userRepository) {

        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
    }

    public List<Budget> getAllBudgets(Long userId) {
        return budgetRepository.findByUserId(userId);
    }

    public Budget addBudget(Long userId, Budget budget) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        budget.setUser(user);

        return budgetRepository.save(budget);
    }

    public Budget updateBudget(
            Long userId,
            Long id,
            Budget budget) {

        Budget existingBudget = budgetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Budget not found"));

        if (!existingBudget.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        existingBudget.setCategory(budget.getCategory());
        existingBudget.setAmount(budget.getAmount());
        existingBudget.setMonth(budget.getMonth());

        return budgetRepository.save(existingBudget);
    }

    public void deleteBudget(Long userId, Long id) {

        Budget existingBudget = budgetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Budget not found"));

        if (!existingBudget.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        budgetRepository.delete(existingBudget);
    }
}