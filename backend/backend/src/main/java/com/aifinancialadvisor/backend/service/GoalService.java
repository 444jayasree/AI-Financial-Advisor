package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.Goal;
import com.aifinancialadvisor.backend.entity.User;
import com.aifinancialadvisor.backend.repository.GoalRepository;
import com.aifinancialadvisor.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalService(
            GoalRepository goalRepository,
            UserRepository userRepository) {

        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    public List<Goal> getAllGoals(Long userId) {
        return goalRepository.findByUserId(userId);
    }

    public Goal addGoal(Long userId, Goal goal) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        goal.setUser(user);

        return goalRepository.save(goal);
    }

    public Goal updateGoal(
            Long userId,
            Long id,
            Goal goal) {

        Goal existingGoal = goalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Goal not found"));

        if (!existingGoal.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        existingGoal.setName(goal.getName());
        existingGoal.setTargetAmount(goal.getTargetAmount());
        existingGoal.setSavedAmount(goal.getSavedAmount());
        existingGoal.setDeadline(goal.getDeadline());

        return goalRepository.save(existingGoal);
    }

    public void deleteGoal(Long userId, Long id) {

        Goal existingGoal = goalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Goal not found"));

        if (!existingGoal.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        goalRepository.delete(existingGoal);
    }
}