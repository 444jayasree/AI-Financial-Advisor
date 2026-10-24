import { useEffect, useState } from "react";
import "./expenses.css";

function Expenses() {
  const [expenses, setExpenses] = useState([]);

  const [formData, setFormData] = useState({
    source: "",
    amount: "",
    date: "",
    category: "Food",
  });

  // Get the logged-in user's ID
  const getUserId = () => {
    try {
      const user = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
      );
      return user?.id;
    } catch {
      return null;
    }
  };

  // Fetch expenses for the logged-in user
  const fetchExpenses = async () => {
    const userId = getUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/expenses?userId=${encodeURIComponent(userId)}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch expenses: ${response.status}`);
      }

      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      console.error("Expense fetch error:", error);
      alert("Unable to load expense data.");
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add expense
  const handleSubmit = async (event) => {
    event.preventDefault();

    const userId = getUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    if (
      !formData.source.trim() ||
      !formData.amount ||
      !formData.date ||
      Number(formData.amount) <= 0
    ) {
      alert("Enter a source, a positive amount, and a date.");
      return;
    }

    const newExpense = {
      title: formData.source.trim(),
      amount: Number(formData.amount),
      date: formData.date,
      category: formData.category,
      description: formData.category,
    };

    try {
      const response = await fetch(
        `http://localhost:8080/api/expenses?userId=${encodeURIComponent(userId)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newExpense),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to add expense: ${response.status}`);
      }

      const savedExpense = await response.json();

      setExpenses((previous) => [savedExpense, ...previous]);

      setFormData({
        source: "",
        amount: "",
        date: "",
        category: "Food",
      });

      alert("Expense added successfully!");
    } catch (error) {
      console.error("Add expense error:", error);
      alert("Unable to add expense.");
    }
  };

  // Delete expense
  const handleDelete = async (id) => {
    const userId = getUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    if (
      !window.confirm("Are you sure you want to delete this expense?")
    ) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/expenses/${id}?userId=${encodeURIComponent(userId)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to delete expense: ${response.status}`);
      }

      setExpenses((previous) =>
        previous.filter((expense) => expense.id !== id)
      );

      alert("Expense deleted successfully!");
    } catch (error) {
      console.error("Delete expense error:", error);
      alert("Unable to delete expense.");
    }
  };

  // Calculate total expenses
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  return (
    <div className="expenses-page">
      <div className="expenses-header">
        <div>
          <h1>Expenses</h1>
          <p>Track and manage all your expenses.</p>
        </div>

        <div className="total-expenses-card">
          <span>Total Expenses</span>
          <strong>
            ₹{totalExpenses.toLocaleString("en-IN")}
          </strong>
        </div>
      </div>

      <div className="expense-form-card">
        <h2>Add Expense</h2>
        <p className="form-subtitle">
          Add a new expense transaction.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="expense-form-grid">
            <div className="form-group">
              <label>Expense Source</label>
              <input
                type="text"
                name="source"
                value={formData.source}
                onChange={handleChange}
                placeholder="Example: Food & Dining"
                required
              />
            </div>

            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Bills">Bills</option>
                <option value="Shopping">Shopping</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <button type="submit" className="add-expense-button">
            + Add Expense
          </button>
        </form>
      </div>

      <div className="expense-transactions-card">
        <div className="transactions-header">
          <div>
            <h2>Expense Transactions</h2>
            <p>Your recent expense activity.</p>
          </div>

          <span className="transaction-count">
            {expenses.length} Transactions
          </span>
        </div>

        <div className="transaction-table">
          <div className="table-header">
            <span>Source</span>
            <span>Date</span>
            <span>Category</span>
            <span>Amount</span>
          </div>

          {expenses.length === 0 ? (
            <div className="transaction-row">
              <span>No expense records found.</span>
            </div>
          ) : (
            expenses.map((expense) => (
              <div className="transaction-row" key={expense.id}>
                <div className="expense-source">
                  <span className="expense-icon">💸</span>
                  <div>
                    <strong>{expense.title}</strong>
                  </div>
                </div>

                <span>{expense.date}</span>

                <span className="category-badge">
                  {expense.category}
                </span>

                <div className="expense-actions">
                  <strong className="expense-amount">
                    -₹{Number(expense.amount || 0).toLocaleString("en-IN")}
                  </strong>

                  <button
                    type="button"
                    className="delete-expense-btn"
                    onClick={() => handleDelete(expense.id)}
                    aria-label={`Delete expense ${expense.title}`}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Expenses;