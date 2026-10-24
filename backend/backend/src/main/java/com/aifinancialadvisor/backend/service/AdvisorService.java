package com.aifinancialadvisor.backend.service;

import com.aifinancialadvisor.backend.entity.Budget;
import com.aifinancialadvisor.backend.entity.Expense;
import com.aifinancialadvisor.backend.entity.Goal;
import com.aifinancialadvisor.backend.entity.Income;
import com.aifinancialadvisor.backend.repository.BudgetRepository;
import com.aifinancialadvisor.backend.repository.ExpenseRepository;
import com.aifinancialadvisor.backend.repository.GoalRepository;
import com.aifinancialadvisor.backend.repository.IncomeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class AdvisorService {

    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final GoalRepository goalRepository;

    public AdvisorService(
            IncomeRepository incomeRepository,
            ExpenseRepository expenseRepository,
            BudgetRepository budgetRepository,
            GoalRepository goalRepository) {

        this.incomeRepository = incomeRepository;
        this.expenseRepository = expenseRepository;
        this.budgetRepository = budgetRepository;
        this.goalRepository = goalRepository;
    }

    public Map<String, Object> getFinancialAdvice() {

        List<Income> incomes = incomeRepository.findAll();
        List<Expense> expenses = expenseRepository.findAll();
        List<Budget> budgets = budgetRepository.findAll();
        List<Goal> goals = goalRepository.findAll();

        double totalIncome = incomes.stream()
                .mapToDouble(i -> i.getAmount() != null ? i.getAmount() : 0)
                .sum();

        double totalExpenses = expenses.stream()
                .mapToDouble(e -> e.getAmount() != null ? e.getAmount() : 0)
                .sum();

        double totalSavings = totalIncome - totalExpenses;

        double savingsRate = 0;

        if (totalIncome > 0) {
            savingsRate = (totalSavings / totalIncome) * 100;
        }

        String currentMonth = LocalDate.now().toString().substring(0, 7);

        double currentMonthExpenses = expenses.stream()
                .filter(e -> e.getDate() != null &&
                        e.getDate().startsWith(currentMonth))
                .mapToDouble(e -> e.getAmount() != null ? e.getAmount() : 0)
                .sum();

        double totalBudget = budgets.stream()
                .filter(b -> b.getMonth() != null &&
                        b.getMonth().equals(currentMonth))
                .mapToDouble(b -> b.getAmount() != null ? b.getAmount() : 0)
                .sum();

        double budgetUsage = 0;

        if (totalBudget > 0) {
            budgetUsage = (currentMonthExpenses / totalBudget) * 100;
        }

        // Find highest expense category
        Map<String, Double> categoryTotals = new HashMap<>();

        for (Expense expense : expenses) {

            String category = expense.getCategory();

            if (category == null || category.isBlank()) {
                category = "Other";
            }

            double amount = expense.getAmount() != null
                    ? expense.getAmount()
                    : 0;

            categoryTotals.put(
                    category,
                    categoryTotals.getOrDefault(category, 0.0) + amount
            );
        }

        String highestExpenseCategory = "None";
        double highestExpenseAmount = 0;

        for (Map.Entry<String, Double> entry : categoryTotals.entrySet()) {

            if (entry.getValue() > highestExpenseAmount) {
                highestExpenseCategory = entry.getKey();
                highestExpenseAmount = entry.getValue();
            }
        }

        // Generate AI-style suggestions
        List<String> insights = new ArrayList<>();

        if (totalIncome == 0) {

            insights.add(
                    "💡 Add your income details to receive personalized financial advice."
            );

        } else {

            if (savingsRate >= 30) {

                insights.add(
                        "💰 Excellent! Your savings rate is healthy."
                );

            } else if (savingsRate >= 20) {

                insights.add(
                        "👍 Good savings rate. Try to increase your monthly savings gradually."
                );

            } else if (savingsRate >= 0) {

                insights.add(
                        "⚠️ Your savings rate is low. Consider reducing unnecessary expenses."
                );

            } else {

                insights.add(
                        "🚨 Your expenses are higher than your income. Review your spending immediately."
                );
            }
        }

        if (totalBudget > 0) {

            if (budgetUsage > 100) {

                insights.add(
                        "🚨 You have exceeded your monthly budget."
                );

            } else if (budgetUsage >= 80) {

                insights.add(
                        "⚠️ You have used more than 80% of your monthly budget."
                );

            } else {

                insights.add(
                        "📊 Your current spending is within your monthly budget."
                );
            }
        }

        if (!highestExpenseCategory.equals("None")) {

            insights.add(
                    "🛒 Your highest spending category is "
                            + highestExpenseCategory
                            + " with ₹"
                            + String.format("%.2f", highestExpenseAmount)
                            + "."
            );
        }

        if (!goals.isEmpty()) {

            insights.add(
                    "🎯 You currently have "
                            + goals.size()
                            + " financial goal(s). Keep saving regularly to reach them."
            );
        } else {

            insights.add(
                    "🎯 Consider creating a financial goal to improve your saving discipline."
            );
        }

        String summary;

        if (totalIncome == 0) {

            summary = "Add income and expense details to get personalized financial advice.";

        } else if (totalSavings < 0) {

            summary = "Your expenses are higher than your income. Focus on reducing unnecessary spending.";

        } else if (savingsRate >= 30) {

            summary = "Excellent financial health! Your savings and spending are well controlled.";

        } else if (savingsRate >= 20) {

            summary = "Good financial health. Continue controlling expenses and increase savings gradually.";

        } else {

            summary = "Your financial health needs improvement. Try to reduce unnecessary expenses and increase savings.";
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("totalIncome", totalIncome);
        result.put("totalExpenses", totalExpenses);
        result.put("totalSavings", totalSavings);
        result.put("savingsRate", savingsRate);
        result.put("currentMonthExpenses", currentMonthExpenses);
        result.put("totalBudget", totalBudget);
        result.put("budgetUsage", budgetUsage);
        result.put("highestExpenseCategory", highestExpenseCategory);
        result.put("highestExpenseAmount", highestExpenseAmount);
        result.put("goalCount", goals.size());
        result.put("insights", insights);
        result.put("summary", summary);

        return result;
    }
}