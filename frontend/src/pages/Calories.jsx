import { useEffect, useState } from "react";

export default function Calories() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadMeals() {
      setLoading(true);
      try {
        const response = await fetch("/api/meals");
        if (!response.ok) throw new Error("Failed to load calories data.");
        setMeals(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to fetch calories.");
      } finally {
        setLoading(false);
      }
    }

    loadMeals();
  }, []);

  const totalCalories = meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Calories</h1>
          <p>Track your food intake and stay on top of your daily calorie goals.</p>
          <div className="metric-card metric-summary">
            <p className="metric-title">Today’s total</p>
            <p className="metric-value">{totalCalories}</p>
            <p className="metric-text">Calories logged from your meals so far.</p>
          </div>
        </div>

        <div className="page-card">
          <h2 className="section-title">Logged meals</h2>
          {loading ? (
            <p>Loading calories…</p>
          ) : error ? (
            <p className="toast error-toast">{error}</p>
          ) : meals.length ? (
            meals.map((meal, index) => (
              <div key={meal._id || meal.id || index} className="list-item">
                <strong>{meal.name}</strong>
                <div>Calories: {meal.calories ?? "—"}</div>
              </div>
            ))
          ) : (
            <p>No meals logged yet. Add a meal to start tracking.</p>
          )}
        </div>
      </div>
    </section>
  );
}
