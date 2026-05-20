import { useState } from "react";

const initialWeights = [
  { date: "Mon", weight: 86.4 },
  { date: "Tue", weight: 86.1 },
  { date: "Wed", weight: 85.9 },
];

export default function Weight() {
  const [weights, setWeights] = useState(initialWeights);
  const [value, setValue] = useState(86.0);

  const addWeight = () => {
    setWeights((current) => [{ date: "Today", weight: Number(value) }, ...current]);
    setValue(86.0);
  };

  return (
    <section className="page-section">
      <div className="page-grid">
        <div className="page-card">
          <h1 className="section-title">Weight</h1>
          <p>Monitor your weight progress and stay focused on your goals.</p>
          <div className="field-group">
            <input
              type="number"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Enter weight in kg"
            />
            <button type="button" onClick={addWeight} className="button">
              Add weight entry
            </button>
          </div>
        </div>

        <div className="page-card">
          <h2 className="section-title">Recent entries</h2>
          {weights.map((entry, index) => (
            <div key={`${entry.date}-${index}`} className="list-item">
              <strong>{entry.date}</strong>
              <div>{entry.weight} kg</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
