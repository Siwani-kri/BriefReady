
export default function RequestInput({
  request,
  setRequest,
  onAnalyze,
  loading
}) {
  return (
    <section className="request-section">

      <div className="hero-top">
        <div className="hero-copy">
          <div className="section-label">START A NEW BRIEF</div>

          <h1>
            Let's make things <span>clear.</span>
          </h1>

          <p className="intro-text">
            Turn client conversations into structured project briefs.
            Identify confirmed requirements, uncover missing details,
            and plan your next steps with confidence.
          </p>
        </div>

        <div className="hero-visual" aria-label="Illustration of the BriefReady analysis workflow">

          <div className="visual-orbit orbit-one"></div>
          <div className="visual-orbit orbit-two"></div>

          <div className="workflow-card request-card">
            <div className="workflow-card-top">
              <span className="visual-dot"></span>
              <span>CLIENT REQUEST</span>
            </div>
            <div className="skeleton-line line-long"></div>
            <div className="skeleton-line line-medium"></div>
            <div className="skeleton-line line-short"></div>
          </div>

          <div className="workflow-connector">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div className="analysis-node">
            <div className="analysis-icon">✳</div>
            <span>BRIEFREADY AI</span>
            <small>Analysing requirements</small>
          </div>

          <div className="workflow-connector connector-bottom">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div className="workflow-results">
            <div className="mini-result confirmed-result">
              <span className="mini-result-icon">✓</span>
              <span>Confirmed</span>
            </div>

            <div className="mini-result unclear-result">
              <span className="mini-result-icon">?</span>
              <span>Unclear</span>
            </div>

            <div className="mini-result missing-result">
              <span className="mini-result-icon">+</span>
              <span>Missing</span>
            </div>
          </div>

        </div>
      </div>

      <div className="request-form">
        <label htmlFor="project-request" className="input-label">
          Client project request
        </label>

        <textarea
          id="project-request"
          value={request}
          onChange={(e) => setRequest(e.target.value)}
          placeholder="Paste the client's message, email, or project description here..."
          rows={8}
          maxLength={12000}
        />

        <div className="input-footer">
          <div className="input-helper">
            <span>Keep the original wording for better analysis.</span>
            <span className="character-count">
              {request.length.toLocaleString()} / 12,000
            </span>
          </div>

          <button
            onClick={onAnalyze}
            disabled={!request.trim() || loading}
          >
            {loading ? "Analysing..." : "Analyse request"}
            {!loading && <span aria-hidden="true"> →</span>}
          </button>
        </div>
      </div>

    </section>
  );
}
