import { useEffect, useState } from "react";
import "./reports.css";

function Reports() {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Fetch real data from backend
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [incomeResponse, expenseResponse] =
          await Promise.all([
            fetch("http://localhost:8080/api/reports/income"),
            fetch("http://localhost:8080/api/reports/expenses"),
          ]);

        if (!incomeResponse.ok || !expenseResponse.ok) {
          throw new Error("Failed to fetch report data");
        }

        const incomeData = await incomeResponse.json();
        const expenseData = await expenseResponse.json();

        setIncomes(incomeData);
        setExpenses(expenseData);
      } catch (error) {
        console.error("Error fetching reports:", error);
      }
    };

    fetchReports();
  }, []);

  // Total income
  const totalIncome = incomes.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // Total expenses
  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // Savings
  const totalSavings = totalIncome - totalExpenses;

  // Savings rate
  const savingsRate =
    totalIncome > 0
      ? ((totalSavings / totalIncome) * 100).toFixed(1)
      : "0.0";

  // Last 6 months
  const getLastSixMonths = () => {
    const months = [];
    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1
      );

      months.push({
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`,

        label: date.toLocaleString("en-US", {
          month: "short",
        }),
      });
    }

    return months;
  };

  const months = getLastSixMonths();

  // Monthly income and expense data
  const monthlyData = months.map((month) => {
    const monthIncome = incomes
      .filter(
        (item) =>
          item.date &&
          item.date.startsWith(month.key)
      )
      .reduce(
        (total, item) =>
          total + Number(item.amount || 0),
        0
      );

    const monthExpense = expenses
      .filter(
        (item) =>
          item.date &&
          item.date.startsWith(month.key)
      )
      .reduce(
        (total, item) =>
          total + Number(item.amount || 0),
        0
      );

    return {
      ...month,
      income: monthIncome,
      expense: monthExpense,
    };
  });

  // Find maximum value for chart
  const maxChartValue = Math.max(
    ...monthlyData.flatMap((item) => [
      item.income,
      item.expense,
    ]),
    1
  );

  // Expense category breakdown
  const categoryTotals = {};

  expenses.forEach((expense) => {
    const category = expense.category || "Other";

    categoryTotals[category] =
      (categoryTotals[category] || 0) +
      Number(expense.amount || 0);
  });

  const categoryData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const maxCategoryAmount =
    Math.max(
      ...categoryData.map((item) => item.amount),
      1
    );

  // Monthly savings target
  const monthlyTarget = 50000;

  return (
    <div className="reports-page">

      {/* Header */}
      <div className="reports-header">
        <div>
          <h1>Financial Reports</h1>
          <p>
            Analyze your income, expenses and savings.
          </p>
        </div>

        <div className="report-period">
          <select>
            <option>Last 6 Months</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="report-cards">

        <div className="report-card">
          <p>Total Income</p>

          <h2>
            ₹{totalIncome.toLocaleString("en-IN")}
          </h2>

          <span className="positive">
            Real income data
          </span>
        </div>

        <div className="report-card">
          <p>Total Expenses</p>

          <h2>
            ₹{totalExpenses.toLocaleString("en-IN")}
          </h2>

          <span className="negative">
            Real expense data
          </span>
        </div>

        <div className="report-card">
          <p>Total Savings</p>

          <h2>
            ₹{totalSavings.toLocaleString("en-IN")}
          </h2>

          <span className="positive">
            Income − Expenses
          </span>
        </div>

        <div className="report-card">
          <p>Savings Rate</p>

          <h2>{savingsRate}%</h2>

          <span
            className={
              Number(savingsRate) >= 20
                ? "positive"
                : "negative"
            }
          >
            {Number(savingsRate) >= 50
              ? "Excellent"
              : Number(savingsRate) >= 20
              ? "Good"
              : "Needs Improvement"}
          </span>
        </div>

      </div>

      {/* Income vs Expenses */}
      <div className="report-section">

        <div className="section-header">
          <div>
            <h2>Income vs Expenses</h2>
            <p>Monthly financial comparison</p>
          </div>
        </div>

        <div className="bar-chart">

          {monthlyData.map((month) => {

            const incomeHeight =
              (month.income / maxChartValue) * 220;

            const expenseHeight =
              (month.expense / maxChartValue) * 220;

            return (
              <div
                className="chart-item"
                key={month.key}
              >
                <div className="bars">

                  <div
                    className="income-bar"
                    style={{
                      height: `${incomeHeight}px`,
                    }}
                    title={`Income: ₹${month.income.toLocaleString(
                      "en-IN"
                    )}`}
                  ></div>

                  <div
                    className="expense-bar"
                    style={{
                      height: `${expenseHeight}px`,
                    }}
                    title={`Expenses: ₹${month.expense.toLocaleString(
                      "en-IN"
                    )}`}
                  ></div>

                </div>

                <span>{month.label}</span>
              </div>
            );
          })}

        </div>

        <div className="chart-legend">

          <span>
            <i className="legend-income"></i>
            Income
          </span>

          <span>
            <i className="legend-expense"></i>
            Expenses
          </span>

        </div>

      </div>

      {/* Expense Breakdown */}
      <div className="report-grid">

        <div className="report-section">

          <h2>Expense Breakdown</h2>
          <p>Where your money is being spent.</p>

          {categoryData.length === 0 ? (
            <p>No expense data available.</p>
          ) : (
            categoryData.map((item) => {

              const percentage =
                (item.amount / maxCategoryAmount) * 100;

              return (
                <div
                  className="expense-row"
                  key={item.category}
                >

                  <div>
                    <span>
                      {item.category}
                    </span>

                    <div className="progress">
                      <div
                        style={{
                          width: `${percentage}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <strong>
                    ₹{item.amount.toLocaleString("en-IN")}
                  </strong>

                </div>
              );
            })
          )}

        </div>

        {/* Savings */}
        <div className="report-section savings-section">

          <h2>Savings Analysis</h2>
          <p>Your savings performance.</p>

          <div className="saving-circle">
            <div>
              <strong>{savingsRate}%</strong>
              <span>Saved</span>
            </div>
          </div>

          <div className="saving-info">

            <div>
              <span>Total Saved</span>

              <strong>
                ₹{totalSavings.toLocaleString("en-IN")}
              </strong>
            </div>

            <div>
              <span>Monthly Target</span>

              <strong>
                ₹{monthlyTarget.toLocaleString("en-IN")}
              </strong>
            </div>

            <div>
              <span>Target Status</span>

              <strong
                className={
                  totalSavings >= monthlyTarget
                    ? "positive"
                    : "negative"
                }
              >
                {totalSavings >= monthlyTarget
                  ? "On Track"
                  : "Below Target"}
              </strong>
            </div>

          </div>

        </div>

      </div>

      {/* Financial Insights */}
      <div className="report-section insights-section">

        <h2>Financial Insights</h2>
        <p>
          Based on your recent financial activity.
        </p>

        <div className="insight">

          <div className="insight-icon">
            💡
          </div>

          <div>

            <h3>
              {Number(savingsRate) >= 30
                ? "Good Savings Performance"
                : "Improve Your Savings"}
            </h3>

            <p>
              {totalIncome === 0
                ? "Add income and expense records to receive personalized financial insights."
                : Number(savingsRate) >= 30
                ? `You are currently saving ${savingsRate}% of your income. This is a healthy savings rate.`
                : `Your current savings rate is ${savingsRate}%. Try reducing unnecessary expenses to increase your savings.`}
            </p>

          </div>

        </div>

        {categoryData.length > 0 && (
          <div className="insight">

            <div className="insight-icon">
              📊
            </div>

            <div>

              <h3>
                Highest Expense Category
              </h3>

              <p>
                Your highest spending category is{" "}
                <strong>
                  {categoryData[0].category}
                </strong>{" "}
                with expenses of ₹
                {categoryData[0].amount.toLocaleString(
                  "en-IN"
                )}
                . Review this category to identify
                possible savings opportunities.
              </p>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default Reports;