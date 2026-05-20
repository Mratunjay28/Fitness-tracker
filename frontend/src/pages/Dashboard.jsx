import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";

function formatNumber(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function buildChartData(days, currentValue, peak) {
  const base = [0.45, 0.52, 0.55, 0.67, 0.54, 0.63, 0.78];
  return days.map((day, index) => ({
    day,
    value: Math.max(120, Math.round((peak || 1600) * base[index])),
  }));
}

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [profileRes, mealsRes, workoutsRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/meals"),
          fetch("/api/workouts"),
        ]);

        if (!profileRes.ok || !mealsRes.ok || !workoutsRes.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        setProfile(await profileRes.json());
        setMeals(await mealsRes.json());
        setWorkouts(await workoutsRes.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const caloriesToday = useMemo(
    () => meals.reduce((sum, meal) => sum + (meal.calories || 0), 0),
    [meals]
  );
  const caloriesBurned = useMemo(
    () => workouts.reduce((sum, workout) => sum + (workout.caloriesBurned ?? Math.round((workout.duration || 0) * 10)), 0),
    [workouts]
  );
  const workoutsThisWeek = workouts.length;
  const streakDays = Math.max(1, Math.min(7, meals.length || 3));

  const proteinGoal = profile?.proteinGoalG ?? 150;
  const carbsGoal = profile?.carbGoalG ?? 280;
  const fatGoal = profile?.fatGoalG ?? 90;

  const proteinValue = meals.reduce((sum, meal) => sum + (meal.proteinG || 0), 0) || 82;
  const carbsValue = meals.reduce((sum, meal) => sum + (meal.carbsG || 0), 0) || 184;
  const fatValue = meals.reduce((sum, meal) => sum + (meal.fatG || 0), 0) || 66;

  const weeklyCalories = buildChartData(["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"], caloriesToday, 1600);
  const weeklyBurn = buildChartData(["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"], caloriesBurned, 420);

  const stats = [
    {
      title: "Calories Today",
      value: caloriesToday || 1420,
      subtitle: `of ${profile?.calorieGoal ?? 2800} goal`,
      accent: "blue",
    },
    {
      title: "Calories Burned",
      value: caloriesBurned || 380,
      subtitle: "from workouts today",
      accent: "purple",
    },
    {
      title: "Workouts / Week",
      value: workoutsThisWeek || 3,
      subtitle: "sessions logged",
      accent: "emerald",
    },
    {
      title: "Active Streak",
      value: streakDays,
      subtitle: "consecutive days",
      accent: "orange",
    },
  ];

  const macroItems = [
    { label: "Protein", value: proteinValue, goal: proteinGoal, color: "#38bdf8" },
    { label: "Carbs", value: carbsValue, goal: carbsGoal, color: "#a855f7" },
    { label: "Fat", value: fatValue, goal: fatGoal, color: "#fb923c" },
  ];

  return (
    <section className="dashboard-shell">
      <div className="dashboard-hero">
        <div>
          <p className="eyebrow">Welcome back,</p>
          <h2>MRATUNJAY</h2>
          <p className="hero-copy">Your AI-powered performance overview for today.</p>
        </div>
        <div className="hero-stats">
          <span className="hero-badge">Premium insights</span>
          <div className="hero-focus">Daily performance at a glance</div>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <article key={stat.title} className={`stat-card stat-card-${stat.accent}`}>
            <p className="stat-label">{stat.title}</p>
            <h3>{formatNumber(stat.value)}</h3>
            <p className="stat-meta">{stat.subtitle}</p>
          </article>
        ))}
      </div>

      <div className="chart-grid">
        <section className="chart-card">
          <div className="chart-card-header">
            <div>
              <p className="chart-label">Weekly Calories</p>
              <h3>{formatNumber(weeklyCalories[weeklyCalories.length - 1].value)}</h3>
            </div>
            <span className="chip">Trend</span>
          </div>
          <div className="bar-grid">
            {weeklyCalories.map((item) => (
              <div key={item.day} className="bar-cell">
                <div className="bar-fill" style={{ height: `${Math.min(100, Math.round((item.value / 1800) * 100))}%` }} />
                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="chart-card">
          <div className="chart-card-header">
            <div>
              <p className="chart-label">Calories Burned / Day</p>
              <h3>{formatNumber(weeklyBurn[weeklyBurn.length - 1].value)}</h3>
            </div>
            <span className="chip chip-secondary">Active</span>
          </div>
          <div className="bar-grid bar-grid-small">
            {weeklyBurn.map((item) => (
              <div key={item.day} className="bar-cell">
                <div className="bar-fill bar-fill-alt" style={{ height: `${Math.min(100, Math.round((item.value / 500) * 100))}%` }} />
                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="macro-grid">
        {macroItems.map((macro) => {
          const percent = Math.min(100, Math.round((macro.value / (macro.goal || 1)) * 100));
          return (
            <div key={macro.label} className="macro-card">
              <div className="macro-ring" style={{ background: `conic-gradient(${macro.color} ${percent}%, rgba(255,255,255,0.08) 0)` }}>
                <div className="macro-ring-inner">
                  <strong>{percent}%</strong>
                </div>
              </div>
              <div className="macro-info">
                <p>{macro.label}</p>
                <strong>{macro.value}/{macro.goal}g</strong>
                <span>Today’s goal</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-footer">
        <div className="footer-card">
          <p className="footer-title">Your next goal</p>
          <p>Keep your streak by logging one more workout today. Consistency builds results.</p>
        </div>
        <div className="footer-card footer-highlight">
          <p className="footer-title">Nutrition tip</p>
          <p>Balance protein and carbs after training to aid recovery and preserve strength.</p>
        </div>
      </div>
    </section>
  );
}
