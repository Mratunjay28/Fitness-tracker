import { useState } from "react";

export default function AiCoach() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("Ask for a workout plan, nutrition idea, or recovery tip.");

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    setResponse(`AI Coach recommends: ${prompt.trim()} — keep the effort steady and recover well.`);
    setPrompt("");
  };

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">AI Coach</h1>
          <p>Get fast training and meal guidance from your virtual coach.</p>
          <div className="field-group">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Ask for a meal idea or workout plan..."
              rows={5}
            />
            <button type="button" onClick={handleSubmit} className="button">
              Ask coach
            </button>
          </div>
        </div>

        <div className="page-card">
          <h2 className="section-title">Coach response</h2>
          <div className="list-item" style={{ background: "rgba(255,255,255,0.04)" }}>
            <p>{response}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
