export default function Analytics() {
  const insights = [
    { title: "Consistency score", value: "86%", subtitle: "Workouts logged this week" },
    { title: "Nutrition balance", value: "72%", subtitle: "Protein vs carbs ratio" },
    { title: "Recovery readiness", value: "Good", subtitle: "Your body is ready for the next session" },
  ];

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Analytics</h1>
          <p>Understand how your workouts and meals are shaping your progress.</p>
          <div className="metric-actions" style={{ gap: "16px" }}>
            {insights.map((item) => (
              <div key={item.title} className="stat-card" style={{ borderRadius: "22px", padding: "22px" }}>
                <p className="stat-label">{item.title}</p>
                <h3 style={{ margin: 0 }}>{item.value}</h3>
                <p className="stat-meta" style={{ marginTop: "10px" }}>{item.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="page-card">
          <h2 className="section-title">Insights</h2>
          <div className="list-item">
            <strong>Best time to train</strong>
            <div>Evening sessions show higher calorie burn.</div>
          </div>
          <div className="list-item">
            <strong>Meal balance</strong>
            <div>Adding one high-protein meal improves recovery.</div>
          </div>
          <div className="list-item">
            <strong>Weekly trend</strong>
            <div>Calories are trending up in a healthy range.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
