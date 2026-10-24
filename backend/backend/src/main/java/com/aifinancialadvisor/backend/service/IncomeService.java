package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.Income;
import com.aifinancialadvisor.backend.entity.User;
import com.aifinancialadvisor.backend.repository.IncomeRepository;
import com.aifinancialadvisor.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IncomeService {

    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;

    public IncomeService(
            IncomeRepository incomeRepository,
            UserRepository userRepository) {

        this.incomeRepository = incomeRepository;
        this.userRepository = userRepository;
    }

    public List<Income> getAllIncome(Long userId) {
    return incomeRepository.findByUser_Id(userId);
}

    public Income addIncome(Long userId, Income income) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        income.setUser(user);

        return incomeRepository.save(income);
    }

    public Income updateIncome(
            Long userId,
            Long id,
            Income income) {

        Income existingIncome = incomeRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Income not found"));

        if (!existingIncome.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        existingIncome.setSource(income.getSource());
        existingIncome.setAmount(income.getAmount());
        existingIncome.setDate(income.getDate());
        existingIncome.setDescription(income.getDescription());

        return incomeRepository.save(existingIncome);
    }

    public void deleteIncome(Long userId, Long id) {

        Income existingIncome = incomeRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Income not found"));

        if (!existingIncome.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        incomeRepository.delete(existingIncome);
    }
}