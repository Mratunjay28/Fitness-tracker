import { useEffect, useState } from "react";

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const response = await fetch("/api/profile");
        if (!response.ok) throw new Error("Failed to load profile.");
        setProfile(await response.json());
      } catch {
        setProfile({ name: "FitAI User", email: "user@example.com", goal: "Build a healthy routine" });
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Settings</h1>
          <p>Update your profile and personalize the app experience.</p>
          {loading ? (
            <p>Loading settings…</p>
          ) : (
            <div className="list-item">
              <strong>Name</strong>
              <div>{profile?.name}</div>
            </div>
          )}
        </div>

        <div className="page-card">
          <h2 className="section-title">Profile details</h2>
          <div className="list-item">
            <strong>Email</strong>
            <div>{profile?.email}</div>
          </div>
          <div className="list-item">
            <strong>Goal</strong>
            <div>{profile?.goal}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
