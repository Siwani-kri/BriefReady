
import { useState } from "react";
import Header from "./components/Header";
import RequestInput from "./components/RequestInput";
import AnalysisResults from "./components/AnalysisResults";
import { analyzeRequest } from "./services/api";
import ProjectBrief from "./components/ProjectBrief";
import ProjectPlanning from "./components/ProjectPlanning";
import "./App.css";

function App() {
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!request.trim() || loading) return;

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const result = await analyzeRequest(request);
      setAnalysis(result);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to analyse your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <RequestInput
          request={request}
          setRequest={setRequest}
          onAnalyze={handleAnalyze}
          loading={loading}
        />

        {loading && (
          <p className="status-message">
            Analysing your request...
          </p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        <AnalysisResults analysis={analysis} />
        {analysis && <ProjectBrief analysis={analysis} />}
        {analysis && <ProjectPlanning analysis={analysis} />}
      </main>

      <footer className="site-footer">
        BriefReady — Better clarity. Better projects.
      </footer>
    </div>
  );
}

export default App;
