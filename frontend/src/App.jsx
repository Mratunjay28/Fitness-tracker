import { useEffect, useState } from "react";
import { Link, Route, Router, Switch, useLocation } from "wouter";
import Dashboard from "./pages/Dashboard.jsx";
import Calories from "./pages/Calories.jsx";
import Meals from "./pages/Meals.jsx";
import Workouts from "./pages/Workouts.jsx";
import Weight from "./pages/Weight.jsx";
import Analytics from "./pages/Analytics.jsx";
import AiCoach from "./pages/AiCoach.jsx";
import Settings from "./pages/Settings.jsx";
import NotFound from "./pages/NotFound.jsx";

const navItems = [
  { path: "/", label: "Dashboard", description: "Your AI-powered performance overview for today.", icon: "🏠" },
  { path: "/calories", label: "Calories", description: "Track daily calorie intake and trends.", icon: "🔥" },
  { path: "/workouts", label: "Workouts", description: "Log sessions and improve consistency.", icon: "💪" },
  { path: "/weight", label: "Weight", description: "Monitor progress and body goals.", icon: "⚖️" },
  { path: "/analytics", label: "Analytics", description: "Review your activity and nutrition metrics.", icon: "📈" },
  { path: "/ai-coach", label: "AI Coach", description: "Get smart training and meal ideas.", icon: "🤖" },
  { path: "/settings", label: "Settings", description: "Adjust profile and application preferences.", icon: "⚙️" },
];

function App() {
  const [location] = useLocation();
  const [apiStatus, setApiStatus] = useState("Loading...");
  const activePage = navItems.find((item) => item.path === location) || navItems[0];

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setApiStatus(data.status || "ok"))
      .catch(() => setApiStatus("Offline"));
  }, []);

  const statusClass = apiStatus === "ok" ? "status-pill success" : apiStatus === "Offline" ? "status-pill danger" : "status-pill warning";

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand-row">
          <div className="brand-mark">F</div>
          <div>
            <div className="brand">FitAI</div>
            <p className="brand-mini">Health, training, and performance.</p>
          </div>
        </div>

        <nav className="app-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`nav-link ${location === item.path ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="status-panel">
          <span className={statusClass}>{apiStatus === "ok" ? "Backend connected" : apiStatus}</span>
        </div>
      </aside>

      <main className="app-main">
        <div className="page-top">
          <div>
            <h1 className="page-heading">{activePage.label}</h1>
            <p className="page-description">{activePage.description}</p>
          </div>
          <div className="app-badge">FitAI MERN</div>
        </div>

        <Router>
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/calories" component={Calories} />
            <Route path="/meals" component={Meals} />
            <Route path="/workouts" component={Workouts} />
            <Route path="/weight" component={Weight} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/ai-coach" component={AiCoach} />
            <Route path="/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </Router>
      </main>
    </div>
  );
}

export default App;
