
import { useState } from "react";

export default function ProjectPlanning({ analysis }) {
  const [completed, setCompleted] = useState([]);

  if (!analysis) return null;

  const deliverables = analysis.deliverables || [];
  const questions = analysis.questions || [];

  const toggleDeliverable = (index) => {
    setCompleted((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  return (
    <div className="project-planning">

      {/* Deliverables */}
      <section className="planning-section">
        <div className="planning-header">
          <div>
            <span className="section-label">PROJECT EXECUTION</span>
            <h2>Deliverables checklist</h2>
            <p>Track the work required for this project.</p>
          </div>

          <span className="progress-count">
            {completed.length}/{deliverables.length} completed
          </span>
        </div>

        {deliverables.length === 0 ? (
          <p className="empty-result">
            No deliverables could be identified.
          </p>
        ) : (
          <div className="deliverable-list">
            {deliverables.map((item, index) => (
              <label className="deliverable-item" key={index}>
                <input
                  type="checkbox"
                  checked={completed.includes(index)}
                  onChange={() => toggleDeliverable(index)}
                />

                <div>
                  <h4 className={
                    completed.includes(index) ? "completed-text" : ""
                  }>
                    {item.title}
                  </h4>

                  <p>{item.description}</p>

                  <span className="source-requirement">
                    Based on: "{item.sourceRequirement}"
                  </span>
                </div>
              </label>
            ))}
          </div>
        )}
      </section>

      {/* Clarification Questions */}
      <section className="planning-section questions-section">
        <div className="planning-header">
          <div>
            <span className="section-label">CLIENT COMMUNICATION</span>
            <h2>Questions to ask</h2>
            <p>Resolve these decisions before starting development.</p>
          </div>
        </div>

        {questions.length === 0 ? (
          <p className="empty-result">
            No clarification questions identified.
          </p>
        ) : (
          <div className="question-list">
            {questions.map((item, index) => (
              <article className="question-item" key={index}>
                <div className="question-top">
                  <span className="question-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className={`priority ${item.priority?.toLowerCase()}`}>
                    {item.priority}
                  </span>
                </div>

                <h4>{item.question}</h4>
                <p>{item.reason}</p>
              </article>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
