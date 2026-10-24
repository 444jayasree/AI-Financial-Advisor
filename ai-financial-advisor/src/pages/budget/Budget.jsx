
import { useEffect, useState } from "react";
import "./budget.css";

function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [formData, setFormData] = useState({
    category: "",
    amount: "",
  });

  // Get the logged-in user
  const getUserId = () => {
    try {
      const loggedInUser = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
      );
      return loggedInUser?.id;
    } catch {
      return null;
    }
  };

  // Load budgets belonging to the logged-in user
  const fetchBudgets = async () => {
    const userId = getUserId();

    if (!userId) {
      console.error("User ID not found. Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/budget?userId=${encodeURIComponent(userId)}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch budgets: ${response.status}`);
      }

      const data = await response.json();
      setBudgets(data);
    } catch (error) {
      console.error("Budget fetch error:", error);
      alert("Unable to load budget data. Check the browser console.");
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const totalBudget = budgets.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // Expense integration will be completed later
  const totalSpent = 0;
  const remaining = totalBudget - totalSpent;

  const overallPercentage =
    totalBudget > 0
      ? Math.round((totalSpent / totalBudget) * 100)
      : 0;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add a new budget or update an existing category budget
  const handleSubmit = async (event) => {
    event.preventDefault();

    const userId = getUserId();
    const amount = Number(formData.amount);

    if (!userId) {
      alert("Please log in again. User ID was not found.");
      return;
    }

    if (!formData.category || !formData.amount || amount <= 0) {
      alert("Please select a category and enter an amount greater than zero.");
      return;
    }

    const existingBudget = budgets.find(
      (item) => item.category === formData.category
    );

    const budgetData = {
      category: formData.category,
      amount,
      month: "2026-10",
    };

    const url = existingBudget
      ? `http://localhost:8080/api/budget/${existingBudget.id}?userId=${encodeURIComponent(userId)}`
      : `http://localhost:8080/api/budget?userId=${encodeURIComponent(userId)}`;

    try {
      const response = await fetch(url, {
        method: existingBudget ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(budgetData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to save budget: ${response.status} ${errorText}`
        );
      }

      const savedBudget = await response.json();

      if (existingBudget) {
        setBudgets((previous) =>
          previous.map((item) =>
            item.id === savedBudget.id ? savedBudget : item
          )
        );
        alert("Budget updated successfully!");
      } else {
        setBudgets((previous) => [...previous, savedBudget]);
        alert("Budget added successfully!");
      }

      setFormData({
        category: "",
        amount: "",
      });
    } catch (error) {
      console.error("Budget save error:", error);
      alert("Unable to save budget. Check the browser console.");
    }
  };

  // Delete a budget belonging to the logged-in user
  const handleDelete = async (id) => {
    const userId = getUserId();

    if (!userId) {
      alert("Please log in again. User ID was not found.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this budget?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/budget/${id}?userId=${encodeURIComponent(userId)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to delete budget: ${response.status} ${errorText}`
        );
      }

      setBudgets((previous) =>
        previous.filter((budget) => budget.id !== id)
      );

      alert("Budget deleted successfully!");
    } catch (error) {
      console.error("Budget delete error:", error);
      alert("Unable to delete budget. Check the browser console.");
    }
  };

  return (
    <div className="budget-page">
      <div className="budget-header">
        <div>
          <h1>Budget</h1>
          <p>Plan and manage your monthly spending.</p>
        </div>

        <div className="budget-month">
          <span>Current Month</span>
          <strong>October 2026</strong>
        </div>
      </div>

      <div className="budget-summary">
        <div className="budget-summary-card">
          <span>Total Budget</span>
          <strong>₹{totalBudget.toLocaleString("en-IN")}</strong>
        </div>

        <div className="budget-summary-card spent-card">
          <span>Total Spent</span>
          <strong>₹{totalSpent.toLocaleString("en-IN")}</strong>
        </div>

        <div className="budget-summary-card remaining-card">
          <span>Remaining</span>
          <strong>₹{remaining.toLocaleString("en-IN")}</strong>
        </div>
      </div>

      <div className="overall-budget-card">
        <div className="overall-budget-header">
          <div>
            <h2>Monthly Budget</h2>
            <p>
              ₹{totalSpent.toLocaleString("en-IN")} of ₹
              {totalBudget.toLocaleString("en-IN")} spent
            </p>
          </div>
          <strong>{overallPercentage}%</strong>
        </div>

        <div className="progress-background">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(overallPercentage, 100)}%`,
            }}
          />
        </div>

        <div className="progress-footer">
          <span>₹{remaining.toLocaleString("en-IN")} remaining</span>
          <span>₹{totalBudget.toLocaleString("en-IN")} total</span>
        </div>
      </div>

      <div className="add-budget-card">
        <h2>Set Budget</h2>
        <p>Create or update a category budget.</p>

        <form onSubmit={handleSubmit}>
          <div className="budget-form">
            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Food & Dining">Food & Dining</option>
                <option value="Transport">Transport</option>
                <option value="Bills">Bills</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Budget Amount</label>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter budget amount"
                required
              />
            </div>
          </div>

          <button type="submit" className="set-budget-button">
            + Set Budget
          </button>
        </form>
      </div>

      <div className="category-budget-card">
        <div className="category-budget-header">
          <div>
            <h2>Category Budgets</h2>
            <p>Track your spending by category.</p>
          </div>
          <span>{budgets.length} Categories</span>
        </div>

        <div className="category-list">
          {budgets.length === 0 ? (
            <div className="category-budget-item">
              <p>No budgets found.</p>
            </div>
          ) : (
            budgets.map((item) => {
              const budgetAmount = Number(item.amount || 0);
              const spent = 0;
              const percentage =
                budgetAmount > 0
                  ? Math.round((spent / budgetAmount) * 100)
                  : 0;
              const categoryRemaining = budgetAmount - spent;

              return (
                <div className="category-budget-item" key={item.id}>
                  <div className="category-top">
                    <div className="category-name">
                      <span className="category-dot" />
                      <strong>{item.category}</strong>
                    </div>

                    <div className="category-amount">
                      <strong>₹{spent.toLocaleString("en-IN")}</strong>
                      <span>
                        {" "}/ ₹{budgetAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="category-progress-background">
                    <div
                      className="category-progress-fill"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="category-bottom">
                    <span>{percentage}% used</span>
                    <span>
                      ₹{categoryRemaining.toLocaleString("en-IN")} remaining
                    </span>
                  </div>

                  <button
                    type="button"
                    className="delete-budget-btn"
                    onClick={() => handleDelete(item.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Budget;
