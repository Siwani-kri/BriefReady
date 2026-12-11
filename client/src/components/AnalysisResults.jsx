
function ResultSection({ title, description, items, type }) {
  return (
    <section className={`result-section ${type}`}>
      <div className="result-heading">
        <div className="result-title-group">
          <span className="result-indicator" />
          <h3>{title}</h3>
          <span className="result-count">{items.length}</span>
        </div>
      </div>

      <p className="result-description">{description}</p>

      {items.length === 0 ? (
        <p className="empty-result">Nothing identified yet.</p>
      ) : (
        <div className="result-list">
          {items.map((item, index) => (
            <article className="result-item" key={index}>
              <p className="source-text">
                "{item.text}"
              </p>

              {item.explanation && (
                <p className="result-explanation">
                  {item.explanation}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AnalysisResults({ analysis }) {
  if (!analysis) return null;

  return (
    <div className="analysis-results">
      <div className="results-header">
        <div>
          <span className="section-label">REQUIREMENT REVIEW</span>
          <h2>Understanding the request</h2>
          <p>
            A breakdown of what's clear, what needs clarification,
            and what's still missing.
          </p>
        </div>
      </div>

      <div className="results-overview">
        <div>
          <span className="overview-number">
            {(analysis.confirmed || []).length}
          </span>
          <span className="overview-label">Confirmed</span>
        </div>

        <div>
          <span className="overview-number">
            {(analysis.unclear || []).length}
          </span>
          <span className="overview-label">Unclear</span>
        </div>

        <div>
          <span className="overview-number">
            {(analysis.missing || []).length}
          </span>
          <span className="overview-label">Missing</span>
        </div>
      </div>

      <ResultSection
        title="Confirmed"
        description="Requirements explicitly stated by the client."
        items={analysis.confirmed || []}
        type="confirmed"
      />

      <ResultSection
        title="Unclear"
        description="Requirements mentioned by the client, but needing more detail."
        items={analysis.unclear || []}
        type="unclear"
      />

      <ResultSection
        title="Missing"
        description="Important project details that the client hasn't specified."
        items={analysis.missing || []}
        type="missing"
      />
    </div>
  );
}
