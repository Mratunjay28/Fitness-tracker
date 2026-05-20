import { useEffect, useState } from "react";

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [name, setName] = useState("");
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadWorkouts() {
      setLoading(true);
      try {
        const response = await fetch("/api/workouts");
        if (!response.ok) throw new Error("Failed to load workouts.");
        setWorkouts(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to fetch workouts.");
      } finally {
        setLoading(false);
      }
    }

    loadWorkouts();
  }, []);

  const addWorkout = async () => {
    if (!name.trim()) {
      setError("Enter a workout name before saving.");
      return;
    }

    try {
      const response = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), duration: Number(duration) || 0 }),
      });

      if (!response.ok) throw new Error("Failed to save workout.");
      const result = await response.json();
      setWorkouts((current) => [...current, result]);
      setName("");
      setDuration(0);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add workout.");
    }
  };

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Workouts</h1>
          <p>Log workouts, stay consistent, and build a better routine.</p>
          <div className="field-group">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Workout name"
            />
            <input
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              placeholder="Minutes"
              type="number"
            />
            <button type="button" onClick={addWorkout} className="button">
              Add workout
            </button>
          </div>
          {error ? <div className="toast error-toast">{error}</div> : null}
        </div>

        <div className="page-card">
          <h2 className="section-title">Workout history</h2>
          {loading ? (
            <p>Loading workouts…</p>
          ) : workouts.length ? (
            workouts.map((workout, index) => (
              <div key={workout._id || workout.id || index} className="list-item">
                <strong>{workout.name}</strong>
                <div>Duration: {workout.duration ?? "—"} min</div>
              </div>
            ))
          ) : (
            <p>No workouts logged yet. Add your first session.</p>
          )}
        </div>
      </div>
    </section>
  );
}
