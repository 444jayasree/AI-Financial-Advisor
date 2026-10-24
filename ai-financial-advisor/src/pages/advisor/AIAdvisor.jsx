import "./advisor.css";
import { useEffect, useState } from "react";

function AIAdvisor() {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/advisor")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load advisor data");
        }
        return res.json();
      })
      .then((data) => {
        setAdvice(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Advisor data error:", error);
        setLoading(false);
      });
  }, []);

  const askAdvisor = () => {
    if (!question.trim()) {
      setResponse("Please enter a financial question.");
      return;
    }

    if (!advice) {
      setResponse("Financial data is not available. Please try again.");
      return;
    }

    const q = question.toLowerCase();

    const totalIncome = Number(advice.totalIncome || 0);
    const totalExpenses = Number(advice.totalExpenses || 0);
    const totalSavings = Number(advice.totalSavings || 0);
    const savingsRate = Number(advice.savingsRate || 0);
    const budgetUsage = Number(advice.budgetUsage || 0);
    const totalBudget = Number(advice.totalBudget || 0);
    const currentMonthExpenses = Number(
      advice.currentMonthExpenses || 0
    );
    const highestExpenseAmount = Number(
      advice.highestExpenseAmount || 0
    );
    const highestExpenseCategory =
      advice.highestExpenseCategory || "Unknown";

    // Check expense-category questions BEFORE general savings questions.
    if (
      q.includes("category") ||
      q.includes("highest expense") ||
      q.includes("reduce expense") ||
      q.includes("reduce spending") ||
      q.includes("cut spending") ||
      q.includes("spend less") ||
      q.includes("where should i reduce") ||
      q.includes("which expense")
    ) {
      if (highestExpenseAmount > 0) {
        const suggestedReduction = highestExpenseAmount * 0.2;

        setResponse(
          `Your highest spending category is ${highestExpenseCategory}, where you spent ₹${highestExpenseAmount.toFixed(
            2
          )}. Try reducing this category by 20%, which could save approximately ₹${suggestedReduction.toFixed(
            2
          )}. Review your purchases and reduce non-essential spending first.`
        );
      } else {
        setResponse(
          "You have no recorded expenses to analyze yet. Add your expenses so I can identify where you could save."
        );
      }
    } else if (
      q.includes("save") ||
      q.includes("saving") ||
      q.includes("savings")
    ) {
      const monthlySavingsTarget = Math.max(0, totalIncome * 0.1);

      if (savingsRate >= 20) {
        setResponse(
          `Your total savings are ₹${totalSavings.toFixed(
            2
          )}, with a savings rate of ${savingsRate.toFixed(
            1
          )}%. Your savings rate is strong. Continue saving regularly and consider maintaining an emergency fund.`
        );
      } else {
        setResponse(
          `Your total savings are ₹${totalSavings.toFixed(
            2
          )}, with a savings rate of ${savingsRate.toFixed(
            1
          )}%. As a starting point, consider setting a monthly savings target of ₹${monthlySavingsTarget.toFixed(
            2
          )}, equal to 10% of your recorded total income.`
        );
      }
    } else if (
      q.includes("expense") ||
      q.includes("spending") ||
      q.includes("spend")
    ) {
      setResponse(
        `Your total expenses are ₹${totalExpenses.toFixed(
          2
        )}. Your highest spending category is ${highestExpenseCategory}, with ₹${highestExpenseAmount.toFixed(
          2
        )} spent. Review this category for possible reductions.`
      );
    } else if (q.includes("budget")) {
      setResponse(
        `Your current month expenses are ₹${currentMonthExpenses.toFixed(
          2
        )}. Your total recorded budget is ₹${totalBudget.toFixed(
          2
        )}. You have used ${budgetUsage.toFixed(
          1
        )}% of your budget.`
      );
    } else if (q.includes("goal")) {
      const goalCount = Number(advice.goalCount || 0);

      setResponse(
        `You currently have ${goalCount} financial goal(s). Set a regular contribution for each goal and review your progress every month.`
      );
    } else if (
      q.includes("income") ||
      q.includes("earn")
    ) {
      setResponse(
        `Your total recorded income is ₹${totalIncome.toFixed(
          2
        )}. Review your income and expenses each month to plan your savings target.`
      );
    } else {
      setResponse(
        advice.summary ||
          "I can help with savings, expense categories, budgets, income, and financial goals. Try asking: Which expense category should I reduce?"
      );
    }
  };

  if (loading) {
    return (
      <div className="advisor-page">
        <div className="advisor-header">
          <h1>AI Financial Advisor</h1>
          <p>Analyzing your financial data...</p>
        </div>
      </div>
    );
  }

  if (!advice) {
    return (
      <div className="advisor-page">
        <div className="advisor-header">
          <h1>AI Financial Advisor</h1>
          <p>Unable to load financial data. Please check that your backend is running.</p>
        </div>
      </div>
    );
  }

  // Financial Health Score
  let score = 50;

  const savingsRate = Number(advice.savingsRate || 0);
  const budgetUsage = Number(advice.budgetUsage || 0);
  const totalSavings = Number(advice.totalSavings || 0);

  if (savingsRate >= 30) {
    score += 25;
  } else if (savingsRate >= 20) {
    score += 18;
  } else if (savingsRate >= 10) {
    score += 10;
  }

  if (budgetUsage <= 70) {
    score += 15;
  } else if (budgetUsage <= 90) {
    score += 10;
  } else if (budgetUsage <= 100) {
    score += 5;
  }

  if (totalSavings >= 0) {
    score += 10;
  } else {
    score -= 20;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let scoreMessage;

  if (score >= 80) {
    scoreMessage =
      "Excellent! Your financial health is strong and your spending is well controlled.";
  } else if (score >= 60) {
    scoreMessage =
      "Good! Your financial situation is stable, but there is room for improvement.";
  } else if (score >= 40) {
    scoreMessage =
      "Your financial health needs attention. Try to reduce unnecessary expenses.";
  } else {
    scoreMessage =
      "Your financial health needs improvement. Focus on controlling expenses and increasing savings.";
  }

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const insights = Array.isArray(advice.insights)
    ? advice.insights
    : [];

  return (
    <div className="advisor-page">
      {/* Header */}
      <div className="advisor-header">
        <h1>AI Financial Advisor</h1>
        <p>Get personalized financial suggestions based on your recorded data.</p>
      </div>

      {/* Financial Health */}
      <div className="advisor-card">
        <h2>Financial Health Score</h2>

        <div className="score-circle">
          <span>{score}%</span>
        </div>

        <p className="score-text">{scoreMessage}</p>
      </div>

      {/* Financial Summary */}
      <div className="advisor-card">
        <h2>Financial Summary</h2>

        <div className="advisor-summary-grid">
          <div className="summary-item">
            <span>Total Income</span>
            <strong>₹{formatMoney(advice.totalIncome)}</strong>
          </div>

          <div className="summary-item">
            <span>Total Expenses</span>
            <strong>₹{formatMoney(advice.totalExpenses)}</strong>
          </div>

          <div className="summary-item">
            <span>Total Savings</span>
            <strong>₹{formatMoney(advice.totalSavings)}</strong>
          </div>

          <div className="summary-item">
            <span>Budget Used</span>
            <strong>
              {Number(advice.budgetUsage || 0).toFixed(1)}%
            </strong>
          </div>
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="advisor-card">
        <h2>AI Suggestions</h2>

        {insights.length > 0 ? (
          insights.map((insight, index) => (
            <div
              className={`tip ${
                index === 0
                  ? "success"
                  : index === 1
                  ? "warning"
                  : "info"
              }`}
              key={index}
            >
              {insight}
            </div>
          ))
        ) : (
          <p>No suggestions are available yet.</p>
        )}
      </div>

      {/* Spending Analysis */}
      <div className="advisor-card">
        <h2>Spending Analysis</h2>

        <div className="analysis-box">
          <p>
            <strong>Highest Expense Category:</strong>{" "}
            {advice.highestExpenseCategory || "No data"}
          </p>

          <p>
            <strong>Amount Spent:</strong>{" "}
            ₹{formatMoney(advice.highestExpenseAmount)}
          </p>

          <p>
            <strong>Current Month Expenses:</strong>{" "}
            ₹{formatMoney(advice.currentMonthExpenses)}
          </p>
        </div>
      </div>

      {/* Ask AI */}
      <div className="advisor-card">
        <h2>Ask AI Advisor</h2>

        <textarea
          placeholder="Ask about savings, expenses, budgets, or goals..."
          rows={5}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button className="ask-btn" onClick={askAdvisor}>
          Ask AI
        </button>
      </div>

      {/* AI Response */}
      <div className="advisor-card">
        <h2>AI Response</h2>

        <div className="response-box" aria-live="polite">
          {response ||
            "Ask a question above to receive personalized financial advice."}
        </div>
      </div>
    </div>
  );
}

export default AIAdvisor;