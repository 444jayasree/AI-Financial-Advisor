package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.Expense;
import com.aifinancialadvisor.backend.entity.User;
import com.aifinancialadvisor.backend.repository.ExpenseRepository;
import com.aifinancialadvisor.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            UserRepository userRepository) {

        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    public List<Expense> getAllExpenses(Long userId) {
    return expenseRepository.findByUser_Id(userId);
}

    public Expense addExpense(Long userId, Expense expense) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        expense.setUser(user);

        return expenseRepository.save(expense);
    }

    public Expense updateExpense(
            Long userId,
            Long id,
            Expense expense) {

        Expense existingExpense = expenseRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Expense not found"));

        if (!existingExpense.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        existingExpense.setTitle(expense.getTitle());
        existingExpense.setAmount(expense.getAmount());
        existingExpense.setDate(expense.getDate());
        existingExpense.setCategory(expense.getCategory());
        existingExpense.setDescription(expense.getDescription());

        return expenseRepository.save(existingExpense);
    }

    public void deleteExpense(Long userId, Long id) {

        Expense existingExpense = expenseRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Expense not found"));

        if (!existingExpense.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        expenseRepository.delete(existingExpense);
    }
}