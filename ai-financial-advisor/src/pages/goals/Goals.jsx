
import { useEffect, useState } from "react";
import "./goals.css";

function Goals() {
  const [goals, setGoals] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    targetAmount: "",
    currentAmount: "",
    deadline: "",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);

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

  // Load goals belonging to the logged-in user
  const fetchGoals = async () => {
    const userId = getUserId();

    if (!userId) {
      console.error("User ID not found. Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/goals?userId=${encodeURIComponent(userId)}`
      );

      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Failed to fetch goals: ${response.status} ${details}`);
      }

      const data = await response.json();

      const mappedGoals = data.map((goal) => ({
        ...goal,
        title: goal.name ?? goal.title ?? "",
        currentAmount: goal.savedAmount ?? goal.currentAmount ?? 0,
      }));

      setGoals(mappedGoals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      alert("Unable to load goals. Check the browser console.");
    }
  };
  useEffect(() => {
    fetchGoals();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      targetAmount: "",
      currentAmount: "",
      deadline: "",
      description: "",
    });
    setEditingId(null);
  };

  // Create a new goal or update the selected goal
  const handleSubmit = async (event) => {
    event.preventDefault();

    const userId = getUserId();
    const targetAmount = Number(formData.targetAmount);
    const currentAmount = Number(formData.currentAmount || 0);

    if (!userId) {
      alert("Please log in again. User ID not found.");
      return;
    }

    if (!formData.title.trim() || !formData.targetAmount ||
        targetAmount <= 0 || currentAmount < 0) {
      alert("Enter a goal title, a positive target amount, and a valid current amount.");
      return;
    }

    const goalData = {
  name: formData.title.trim(),
  targetAmount,
  savedAmount: currentAmount,
  deadline: formData.deadline || null,
};

    const url = editingId
      ? `http://localhost:8080/api/goals/${editingId}?userId=${encodeURIComponent(userId)}`
      : `http://localhost:8080/api/goals?userId=${encodeURIComponent(userId)}`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(goalData),
      });

      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Failed to save goal: ${response.status} ${details}`);
      }

      const savedGoal = await response.json();

      if (editingId) {
        setGoals((previous) =>
          previous.map((goal) =>
            goal.id === savedGoal.id ? savedGoal : goal
          )
        );
        alert("Goal updated successfully!");
      } else {
        setGoals((previous) => [...previous, savedGoal]);
        alert("Goal added successfully!");
      }

      resetForm();
    } catch (error) {
      console.error("Error saving goal:", error);
      alert("Unable to save goal. Check the browser console.");
    }
  };

  // Load a goal into the form for editing
  const handleEdit = (goal) => {
    setEditingId(goal.id);
    setFormData({
      title: goal.title || "",
      targetAmount: String(goal.targetAmount ?? ""),
      currentAmount: String(goal.currentAmount ?? ""),
      deadline: goal.deadline ? String(goal.deadline).slice(0, 10) : "",
      description: goal.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete a goal
  const handleDelete = async (id) => {
    const userId = getUserId();

    if (!userId) {
      alert("Please log in again. User ID not found.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this goal?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/goals/${id}?userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Failed to delete goal: ${response.status} ${details}`);
      }

      setGoals((previous) => previous.filter((goal) => goal.id !== id));

      if (editingId === id) {
        resetForm();
      }

      alert("Goal deleted successfully!");
    } catch (error) {
      console.error("Error deleting goal:", error);
      alert("Unable to delete goal. Check the browser console.");
    }
  };

  // Calculate total goal progress
  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.targetAmount || 0),
    0
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.currentAmount || 0),
    0
  );

  const overallProgress =
    totalTarget > 0
      ? Math.round((totalSaved / totalTarget) * 100)
      : 0;

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <h1>Financial Goals</h1>
          <p>Set goals, track your savings, and monitor your progress.</p>
        </div>
      </div>

      <div className="goals-summary">
        <div className="goals-summary-card">
          <span>Total Goals</span>
          <strong>{goals.length}</strong>
        </div>

        <div className="goals-summary-card">
          <span>Total Target</span>
          <strong>₹{totalTarget.toLocaleString("en-IN")}</strong>
        </div>

        <div className="goals-summary-card">
          <span>Total Saved</span>
          <strong>₹{totalSaved.toLocaleString("en-IN")}</strong>
        </div>

        <div className="goals-summary-card">
          <span>Overall Progress</span>
          <strong>{overallProgress}%</strong>
        </div>
      </div>

      <div className="goal-form-card">
        <h2>{editingId ? "Update Goal" : "Create a Goal"}</h2>
        <p>Enter your goal details below.</p>

        <form onSubmit={handleSubmit}>
          <div className="goal-form-grid">
            <div className="form-group">
              <label htmlFor="goal-title">Goal Title</label>
              <input
                id="goal-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Buy a laptop"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-target">Target Amount (₹)</label>
              <input
                id="goal-target"
                name="targetAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.targetAmount}
                onChange={handleChange}
                placeholder="Enter target amount"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-current">Amount Saved (₹)</label>
              <input
                id="goal-current"
                name="currentAmount"
                type="number"
                min="0"
                step="0.01"
                value={formData.currentAmount}
                onChange={handleChange}
                placeholder="Enter amount saved"
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-deadline">Target Date</label>
              <input
                id="goal-deadline"
                name="deadline"
                type="date"
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>

            <div className="form-group goal-description">
              <label htmlFor="goal-description">Description</label>
              <textarea
                id="goal-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your financial goal"
                rows={3}
              />
            </div>
          </div>

          <div className="goal-form-actions">
            <button type="submit" className="add-goal-button">
              {editingId ? "Update Goal" : "+ Add Goal"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="cancel-goal-button"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="goals-list-card">
        <div className="goals-list-header">
          <div>
            <h2>Your Goals</h2>
            <p>Track each financial goal below.</p>
          </div>
          <span>{goals.length} Goals</span>
        </div>

        <div className="goals-list">
          {goals.length === 0 ? (
            <div className="goal-empty-state">
              <p>No goals found. Create your first financial goal above.</p>
            </div>
          ) : (
            goals.map((goal) => {
              const target = Number(goal.targetAmount || 0);
              const saved = Number(goal.currentAmount || 0);
              const progress =
                target > 0
                  ? Math.min(Math.round((saved / target) * 100), 100)
                  : 0;

              return (
                <div className="goal-item" key={goal.id}>
                  <div className="goal-item-header">
                    <div>
                      <h3>{goal.title}</h3>
                      {goal.description && <p>{goal.description}</p>}
                    </div>

                    <span>{progress}%</span>
                  </div>

                  <div className="goal-progress-background">
                    <div
                      className="goal-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="goal-item-details">
                    <span>
                      Saved: ₹{saved.toLocaleString("en-IN")}
                    </span>
                    <span>
                      Target: ₹{target.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {goal.deadline && (
                    <p className="goal-deadline">
                      Target date: {String(goal.deadline).slice(0, 10)}
                    </p>
                  )}

                  <div className="goal-item-actions">
                    <button
                      type="button"
                      className="edit-goal-button"
                      onClick={() => handleEdit(goal)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-goal-button"
                      onClick={() => handleDelete(goal.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Goals;
