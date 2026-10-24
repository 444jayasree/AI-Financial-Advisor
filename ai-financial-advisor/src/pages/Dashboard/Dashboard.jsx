import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import "./dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
      );
    } catch {
      return null;
    }
  });

  const userName = loggedInUser?.name || "User";

  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);

  // LOAD USER-SPECIFIC DATA
  useEffect(() => {
    if (!loggedInUser?.id) {
      navigate("/login", { replace: true });
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const userId = loggedInUser.id;

        const [
          incomeResponse,
          expenseResponse,
          budgetResponse,
        ] = await Promise.all([
          fetch(
            `http://localhost:8080/api/income?userId=${encodeURIComponent(userId)}`
          ),
          fetch(
            `http://localhost:8080/api/expenses?userId=${encodeURIComponent(userId)}`
          ),
          fetch(
            `http://localhost:8080/api/budget?userId=${encodeURIComponent(userId)}`
          ),
        ]);

        if (
          !incomeResponse.ok ||
          !expenseResponse.ok ||
          !budgetResponse.ok
        ) {
          throw new Error(
            `Failed to load dashboard data. Income: ${incomeResponse.status}, Expenses: ${expenseResponse.status}, Budget: ${budgetResponse.status}`
          );
        }

        const [incomeData, expenseData, budgetData] =
          await Promise.all([
            incomeResponse.json(),
            expenseResponse.json(),
            budgetResponse.json(),
          ]);

        setIncomes(incomeData);
        setExpenses(expenseData);
        setBudgets(budgetData);
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    fetchDashboardData();
  }, [loggedInUser, navigate]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    setLoggedInUser(null);
    navigate("/login", { replace: true });
  };

  // CURRENT MONTH
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  const currentMonth = String(
    currentDate.getMonth() + 1
  ).padStart(2, "0");

  const currentMonthKey = `${currentYear}-${currentMonth}`;

  const currentMonthName = currentDate.toLocaleString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  // MONTHLY DATA
  const monthlyIncome = incomes
    .filter(
      (item) =>
        item.date &&
        item.date.startsWith(currentMonthKey)
    )
    .reduce(
      (total, item) =>
        total + Number(item.amount || 0),
      0
    );

  const monthlyExpenses = expenses
    .filter(
      (item) =>
        item.date &&
        item.date.startsWith(currentMonthKey)
    )
    .reduce(
      (total, item) =>
        total + Number(item.amount || 0),
      0
    );

  const monthlySavings = monthlyIncome - monthlyExpenses;

  // TOTAL DATA
  const totalIncome = incomes.reduce(
    (total, item) =>
      total + Number(item.amount || 0),
    0
  );

  const totalExpenses = expenses.reduce(
    (total, item) =>
      total + Number(item.amount || 0),
    0
  );

  const totalSavings = totalIncome - totalExpenses;

  // BUDGET
  const currentBudgets = budgets.filter(
    (budget) => budget.month === currentMonthKey
  );

  const totalBudget = currentBudgets.reduce(
    (total, budget) =>
      total + Number(budget.amount || 0),
    0
  );

  const budgetRemaining = totalBudget - monthlyExpenses;

  const budgetPercentage =
    totalBudget > 0
      ? Math.min(
          Math.round(
            (monthlyExpenses / totalBudget) * 100
          ),
          100
        )
      : 0;

  // RECENT TRANSACTIONS
  const recentIncome = incomes.map((item) => ({
    id: `income-${item.id}`,
    type: "income",
    title: item.source,
    amount: Number(item.amount || 0),
    date: item.date,
    icon: "💰",
  }));

  const recentExpenses = expenses.map((item) => ({
    id: `expense-${item.id}`,
    type: "expense",
    title: item.title,
    amount: Number(item.amount || 0),
    date: item.date,
    icon: "💳",
  }));

  const recentTransactions = [
    ...recentIncome,
    ...recentExpenses,
  ]
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )
    .slice(0, 5);

  // LAST SIX MONTHS
  const getLastSixMonths = () => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        currentYear,
        currentDate.getMonth() - i,
        1
      );

      const year = date.getFullYear();

      const month = String(
        date.getMonth() + 1
      ).padStart(2, "0");

      months.push({
        key: `${year}-${month}`,
        label: date.toLocaleString("en-US", {
          month: "short",
        }),
      });
    }

    return months;
  };

  const months = getLastSixMonths();

  const monthlyChartData = months.map((month) => {
    const income = incomes
      .filter(
        (item) =>
          item.date && item.date.startsWith(month.key)
      )
      .reduce(
        (total, item) =>
          total + Number(item.amount || 0),
        0
      );

    const expense = expenses
      .filter(
        (item) =>
          item.date && item.date.startsWith(month.key)
      )
      .reduce(
        (total, item) =>
          total + Number(item.amount || 0),
        0
      );

    return { ...month, income, expense };
  });

  const maxChartValue = Math.max(
    ...monthlyChartData.flatMap((item) => [
      item.income,
      item.expense,
    ]),
    1
  );

  // UI
  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">₹</div>
          <div>
            <h2>AI Advisor</h2>
            <span>Financial Assistant</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active">
            <span>📊</span> Dashboard
          </Link>
          <Link to="/income" className="nav-item">
            <span>💰</span> Income
          </Link>
          <Link to="/expenses" className="nav-item">
            <span>💳</span> Expenses
          </Link>
          <Link to="/budget" className="nav-item">
            <span>📋</span> Budget
          </Link>
          <Link to="/goals" className="nav-item">
            <span>🎯</span> Goals
          </Link>
          <Link to="/reports" className="nav-item">
            <span>📈</span> Reports
          </Link>
          <Link to="/advisor" className="nav-item">
            <span>🤖</span> AI Advisor
          </Link>
          <Link to="/profile" className="nav-item">
            <span>👤</span> Profile
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Good morning, {userName}! 👋</h1>
            <p>Here's your financial overview for today.</p>
          </div>

          <div className="user-profile">
            <div className="notification">🔔</div>
            <div className="avatar">
              {userName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="user-info">
              <strong>{userName}</strong>
              <span>Personal Account</span>
            </div>
          </div>
        </header>

        <section className="summary-grid">
          <div className="summary-card balance-card">
            <div className="card-top">
              <span>Total Balance</span>
              <div className="card-icon">₹</div>
            </div>
            <h2>₹{totalSavings.toLocaleString("en-IN")}</h2>
            <p className="positive">Current balance</p>
          </div>

          <div className="summary-card income-card">
            <div className="card-top">
              <span>Monthly Income</span>
              <div className="card-icon">↗</div>
            </div>
            <h2>₹{monthlyIncome.toLocaleString("en-IN")}</h2>
            <p className="positive">Current month</p>
          </div>

          <div className="summary-card expense-card">
            <div className="card-top">
              <span>Monthly Expenses</span>
              <div className="card-icon">↘</div>
            </div>
            <h2>₹{monthlyExpenses.toLocaleString("en-IN")}</h2>
            <p className="negative">Current month</p>
          </div>

          <div className="summary-card savings-card">
            <div className="card-top">
              <span>Total Savings</span>
              <div className="card-icon">💎</div>
            </div>
            <h2>₹{totalSavings.toLocaleString("en-IN")}</h2>
            <p className="positive">Income − Expenses</p>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="dashboard-card chart-card">
            <div className="section-header">
              <div>
                <h3>Income vs Expenses</h3>
                <p>Your financial activity over the last 6 months</p>
              </div>
              <select defaultValue="6">
                <option value="6">Last 6 Months</option>
                <option value="12">Last 12 Months</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div className="chart">
              <div className="chart-y-axis">
                <span>₹{maxChartValue.toLocaleString("en-IN")}</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>₹0</span>
              </div>

              <div className="chart-area">
                <div className="grid-line"></div>
                <div className="grid-line"></div>
                <div className="grid-line"></div>
                <div className="grid-line"></div>
                <div className="grid-line"></div>

                <div className="bars">
                  {monthlyChartData.map((month) => {
                    const incomeHeight =
                      (month.income / maxChartValue) * 100;
                    const expenseHeight =
                      (month.expense / maxChartValue) * 100;

                    return (
                      <div className="month" key={month.key}>
                        <div className="bar-group">
                          <div
                            className="bar income-bar"
                            style={{ height: `${incomeHeight}%` }}
                            title={`Income ₹${month.income.toLocaleString("en-IN")}`}
                          ></div>
                          <div
                            className="bar expense-bar"
                            style={{ height: `${expenseHeight}%` }}
                            title={`Expenses ₹${month.expense.toLocaleString("en-IN")}`}
                          ></div>
                        </div>
                        <span>{month.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-income"></i> Income
              </span>
              <span>
                <i className="legend-expense"></i> Expenses
              </span>
            </div>
          </div>

          <div className="dashboard-card budget-card">
            <div className="section-header">
              <div>
                <h3>Monthly Budget</h3>
                <p>{currentMonthName}</p>
              </div>
              <Link to="/budget" className="view-link">
                View
              </Link>
            </div>

            <div className="budget-total">
              <strong>₹{monthlyExpenses.toLocaleString("en-IN")}</strong>
              <span>
                of ₹{totalBudget.toLocaleString("en-IN")} spent
              </span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-value"
                style={{ width: `${budgetPercentage}%` }}
              ></div>
            </div>

            <p className="budget-remaining">
              ₹{Math.max(budgetRemaining, 0).toLocaleString("en-IN")} remaining
            </p>

            {currentBudgets.length === 0 ? (
              <div className="budget-item">
                <span>No budget added for this month.</span>
              </div>
            ) : (
              currentBudgets.slice(0, 4).map((budget) => (
                <div className="budget-item" key={budget.id}>
                  <div>
                    <span className="budget-dot food"></span>
                    <span>{budget.category}</span>
                  </div>
                  <strong>
                    ₹{Number(budget.amount || 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bottom-grid">
          <div className="dashboard-card transactions-card">
            <div className="section-header">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest financial activity</p>
              </div>
              <Link to="/expenses" className="view-link">
                View All
              </Link>
            </div>

            <div className="transaction-list">
              {recentTransactions.length === 0 ? (
                <p>No transactions available.</p>
              ) : (
                recentTransactions.map((transaction) => (
                  <div className="transaction" key={transaction.id}>
                    <div className="transaction-icon">
                      {transaction.icon}
                    </div>
                    <div className="transaction-info">
                      <strong>{transaction.title}</strong>
                      <span>{transaction.date}</span>
                    </div>
                    <strong
                      className={
                        transaction.type === "income"
                          ? "transaction-income"
                          : "transaction-expense"
                      }
                    >
                      {transaction.type === "income" ? "+" : "-"}₹
                      {transaction.amount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="dashboard-card advisor-card">
            <div className="advisor-icon">🤖</div>
            <h3>AI Financial Advisor</h3>
            <p>
              Your financial summary is calculated from your real income
              and expense data.
            </p>

            <div className="advisor-tip">
              <strong>💡 Smart Tip</strong>
              <span>
                {monthlyIncome === 0
                  ? "Add your income to start receiving financial insights."
                  : monthlyExpenses > monthlyIncome
                  ? "Your expenses are higher than your income. Consider reducing unnecessary spending."
                  : `You have saved ₹${Math.max(
                      monthlySavings,
                      0
                    ).toLocaleString("en-IN")} this month.`}
              </span>
            </div>

            <Link to="/advisor" className="advisor-button">
              Ask AI Advisor →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;