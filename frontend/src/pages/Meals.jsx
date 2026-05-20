import { useEffect, useState } from "react";

export default function Meals() {
  const [meals, setMeals] = useState([]);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadMeals() {
      setLoading(true);
      try {
        const response = await fetch("/api/meals");
        if (!response.ok) throw new Error("Failed to load meals.");
        setMeals(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to fetch meals.");
      } finally {
        setLoading(false);
      }
    }

    loadMeals();
  }, []);

  const addMeal = async () => {
    if (!name.trim()) {
      setError("Enter a meal name before saving.");
      return;
    }

    try {
      const response = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), calories: Number(calories) || 0 }),
      });

      if (!response.ok) throw new Error("Failed to save meal.");
      const result = await response.json();
      setMeals((current) => [...current, result]);
      setName("");
      setCalories(0);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add meal.");
    }
  };

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Meals</h1>
          <p>Track what you eat and keep your daily calories in check.</p>
          <div className="field-group">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Meal name"
            />
            <input
              value={calories}
              onChange={(event) => setCalories(event.target.value)}
              placeholder="Calories"
              type="number"
            />
            <button type="button" onClick={addMeal} className="button">
              Add meal
            </button>
          </div>
          {error ? <div className="toast error-toast">{error}</div> : null}
        </div>

        <div className="page-card">
          <h2 className="section-title">Meal history</h2>
          {loading ? (
            <p>Loading meals…</p>
          ) : meals.length ? (
            meals.map((meal, index) => (
              <div key={meal._id || meal.id || index} className="list-item">
                <strong>{meal.name}</strong>
                <div>Calories: {meal.calories ?? "—"}</div>
              </div>
            ))
          ) : (
            <p>No meals logged yet. Add one to get started.</p>
          )}
        </div>
      </div>
    </section>
  );
}
