
import { useState } from "react";

function createBrief(analysis) {
  const confirmed = analysis.confirmed || [];
  const unresolved = [
    ...(analysis.unclear || []).map((item) => ({
      ...item,
      category: "Needs clarification"
    })),
    ...(analysis.missing || []).map((item) => ({
      ...item,
      category: "Not specified"
    }))
  ];

  return `PROJECT BRIEF

CONFIRMED REQUIREMENTS
${confirmed.length
    ? confirmed.map((item) => `- ${item.text}`).join("\n")
    : "No confirmed requirements identified."}

PENDING CLARIFICATIONS
${unresolved.length
    ? unresolved.map((item, index) => {
        return `${index + 1}. ${item.text}
   Status: ${item.category}
   Explanation: ${item.explanation || "Further clarification required."}${item.relatedRequirement
          ? `\n   Related requirement: ${item.relatedRequirement}`
          : ""}`;
      }).join("\n\n")
    : "No pending clarifications identified."}

REVIEW NOTE
This brief is based on the information explicitly provided by the client.
All pending details require confirmation before project execution.`;
}

export default function ProjectBrief({ analysis }) {
  const [brief, setBrief] = useState(() => createBrief(analysis));
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="project-brief">
      <div className="brief-header">
        <div>
          <span className="section-label">GENERATED DOCUMENT</span>
          <h2>Project brief</h2>
          <p>
            Review and edit the project requirements before sharing.
          </p>
        </div>

        <button className="copy-button" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy brief"}
        </button>
      </div>

      <textarea
        className="brief-editor"
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={18}
        aria-label="Editable project brief"
      />

      <p className="brief-note">
        This is an editable draft. Review all details before sharing.
      </p>
    </section>
  );
}
