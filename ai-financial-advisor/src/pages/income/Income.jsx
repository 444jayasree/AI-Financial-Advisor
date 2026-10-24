import { useEffect, useState } from "react";
import "./income.css";

function Income() {
  // Get the logged-in user's ID
  const getLoggedInUserId = () => {
    try {
      const loggedInUser = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
      );

      return loggedInUser?.id;
    } catch {
      return null;
    }
  };

  const [incomeList, setIncomeList] = useState([]);
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("Job");

  // Get income data for the logged-in user
  const fetchIncome = async () => {
    const userId = getLoggedInUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/income?userId=${userId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch income");
      }

      const data = await response.json();
      setIncomeList(data);
    } catch (error) {
      console.error("Income fetch error:", error);
      alert("Unable to load income data.");
    }
  };

  // Load income when page opens
  useEffect(() => {
    fetchIncome();
  }, []);

  // Add income
  const handleSubmit = async (event) => {
    event.preventDefault();

    const userId = getLoggedInUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    if (!source.trim() || !amount || !date || Number(amount) <= 0) {
      alert("Please enter a source, a valid positive amount, and a date.");
      return;
    }

    const newIncome = {
      source: source.trim(),
      amount: Number(amount),
      date,
      description: category,
    };

    try {
      const response = await fetch(
        `http://localhost:8080/api/income?userId=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newIncome),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add income");
      }

      const savedIncome = await response.json();

      setIncomeList((previousList) => [
        ...previousList,
        savedIncome,
      ]);

      setSource("");
      setAmount("");
      setDate("");
      setCategory("Job");

      alert("Income added successfully!");
    } catch (error) {
      console.error("Add income error:", error);
      alert("Unable to add income.");
    }
  };

  // Delete income belonging to the logged-in user
  const handleDelete = async (id) => {
    const userId = getLoggedInUserId();

    if (!userId) {
      alert("Please log in again.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this income?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/income/${id}?userId=${userId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete income");
      }

      setIncomeList((previousList) =>
        previousList.filter((income) => income.id !== id)
      );

      alert("Income deleted successfully!");
    } catch (error) {
      console.error("Delete income error:", error);
      alert("Unable to delete income.");
    }
  };

  // Calculate total income
  const totalIncome = incomeList.reduce(
    (total, income) => total + Number(income.amount || 0),
    0
  );

  return (
    <div className="income-page">
      <div className="income-header">
        <div>
          <h1>Income</h1>
          <p>Track and manage all your income sources.</p>
        </div>

        <div className="income-total-card">
          <span>Total Income</span>
          <h2>₹{totalIncome.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      <div className="income-card">
        <h2>Add Income</h2>
        <p className="income-subtitle">
          Add a new income transaction.
        </p>

        <form onSubmit={handleSubmit} className="income-form">
          <div className="form-group">
            <label>Income Source</label>
            <input
              type="text"
              placeholder="Example: Salary"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="Job">Job</option>
              <option value="Freelance">Freelance</option>
              <option value="Business">Business</option>
              <option value="Investment">Investment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button type="submit" className="add-income-btn">
            + Add Income
          </button>
        </form>
      </div>

      <div className="income-card">
        <div className="income-list-header">
          <div>
            <h2>Income Transactions</h2>
            <p className="income-subtitle">
              Your recent income activity.
            </p>
          </div>

          <span className="income-count">
            {incomeList.length} Transactions
          </span>
        </div>

        <div className="income-table">
          <div className="income-table-header">
            <span>Source</span>
            <span>Category</span>
            <span>Date</span>
            <span>Amount</span>
          </div>

          {incomeList.length === 0 ? (
            <div className="income-row">
              <span>No income records found.</span>
            </div>
          ) : (
            incomeList.map((income) => (
              <div className="income-row" key={income.id}>
                <span className="income-source">
                  💰 {income.source}
                </span>

                <span>
                  <span className="category-badge">
                    {income.description}
                  </span>
                </span>

                <span>{income.date}</span>

                <div className="income-actions">
                  <span className="income-amount">
                    +₹
                    {Number(income.amount || 0).toLocaleString("en-IN")}
                  </span>

                  <button
                    type="button"
                    className="delete-income-btn"
                    onClick={() => handleDelete(income.id)}
                    aria-label={`Delete income ${income.source}`}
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

export default Income;