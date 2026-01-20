// Plagiarism.tsx
import { useState } from "react";
import type { PlagiarismData, SemanticMatch } from "../types/types";

interface PlagiarismProps {
  plagiarism: PlagiarismData;
}

const levelColors = {
  HIGH: { bg: "#fff1f2", border: "#ef4444", text: "#7f1d1d" },
  MEDIUM: { bg: "#fffbeb", border: "#f59e0b", text: "#7c2d12" },
  LOW: { bg: "#f8fafc", border: "#64748b", text: "#0f172a" },
};

export default function Plagiarism({ plagiarism }: PlagiarismProps) {
  const [activeTab, setActiveTab] = useState<"semantic" | "structural">("semantic");

  const grouped = plagiarism.semantic_grouped || {};

  const formatNumber = (v: any, decimals = 2) => {
    if (typeof v === "number" && Number.isFinite(v)) return v.toFixed(decimals);
    const n = Number(v);
    if (!Number.isNaN(n)) return n.toFixed(decimals);
    return "N/A";
  };

  return (
    <div className="plagiarism-section">
      <h2>🔍 Plagiarism Analysis</h2>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "semantic" ? "active" : ""}`}
          onClick={() => setActiveTab("semantic")}
          aria-selected={activeTab === "semantic"}
        >
          Semantic
        </button>
        <button
          className={`tab ${activeTab === "structural" ? "active" : ""}`}
          onClick={() => setActiveTab("structural")}
          aria-selected={activeTab === "structural"}
        >
          Structural
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "semantic" && (
          <div>
            {Object.keys(grouped).length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">✓</span>
                <p>No semantic plagiarism detected</p>
              </div>
            ) : (
              Object.entries(grouped).map(([student, sources]) => (
                <div key={student} className="student-group">
                  <h3 className="student-name">📄 {student}</h3>
                  {Object.entries(sources).map(([source, matches]) => (
                    <div key={source} className="source-group">
                      <h4 className="source-name">Copied from → {source}</h4>
                      {(matches as SemanticMatch[]).map((m, i) => {
                        const levelKey = (m.level as keyof typeof levelColors) || "LOW";
                        const colors = levelColors[levelKey];
                        const simPct = typeof m.similarity === "number" && Number.isFinite(m.similarity)
                          ? (m.similarity * 100).toFixed(1) + "%"
                          : (typeof m.similarity === "string" ? m.similarity : "N/A");

                        return (
                          <div
                            key={i}
                            className="match-card"
                            style={{
                              background: colors.bg,
                              borderLeft: `4px solid ${colors.border}`,
                            }}
                          >
                            <p className="match-sentence" style={{ color: colors.text }}>
                              "{m.sentence_1}"
                            </p>
                            <div className="match-meta">
                              <span className="similarity">
                                Similarity: <strong>{simPct}</strong>
                              </span>
                              <span
                                className="level-badge"
                                style={{
                                  background: colors.border,
                                  color: "white",
                                }}
                              >
                                {m.level || "UNKNOWN"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "structural" && (
          <div>
            {!plagiarism.structural || plagiarism.structural.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">✓</span>
                <p>No structural plagiarism detected</p>
              </div>
            ) : (
              plagiarism.structural.map((p, i) => (
                <div key={i} className="comparison-card">
                  <div className="comparison-header">
                    <span className="student-tag">{p.student_1}</span>
                    <span className="arrow">↔</span>
                    <span className="student-tag">{p.student_2}</span>
                  </div>
                  <p className="similarity-text">
                    Structural Similarity: <strong>{((Number(p.structural_similarity) || 0) * 100).toFixed(1)}%</strong>
                  </p>

                  {p.matches && p.matches.length > 0 ? (
                    <div className="matches-list">
                      <h4>Detected structural matches</h4>
                      {p.matches.map((m, idx) => (
                        <div key={idx} className="match-row">
                          <div className="match-meta">
                            <span className="match-idx">Para {m.para_idx_1 + 1} ↔ Para {m.para_idx_2 + 1}</span>
                            <span className="match-sim">{(m.similarity * 100).toFixed(1)}%</span>
                          </div>
                          <div className="match-texts">
                            <div className="text-block">{m.text_1.length > 300 ? m.text_1.slice(0, 300) + '...' : m.text_1}</div>
                            <div className="text-block">{m.text_2.length > 300 ? m.text_2.slice(0, 300) + '...' : m.text_2}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        )}


      </div>

      <style>{`
        .plagiarism-section {
          margin: 40px auto;
          max-width: 1100px;
          padding: 28px;
          background: white;
          border-radius: 14px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
        }

        .plagiarism-section h2 {
          font-size: 26px;
          margin: 0 0 18px 0;
          background: linear-gradient(90deg,#667eea,#764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: #111827;
        }

        .tabs {
          display: flex;
          gap: 8px;
          margin: 20px 0 24px 0;
          border-bottom: 2px solid #eef2ff;
        }

        .tab {
          padding: 10px 18px;
          background: none;
          border: none;
          font-size: 15px;
          font-weight: 600;
          color: #475569;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          transition: all 0.2s ease;
          margin-bottom: -2px;
        }

        .tab:hover {
          color: #111827;
          background: #fbfdff;
        }

        .tab.active {
          color: #4f46e5;
          border-bottom-color: #4f46e5;
        }

        .tab-content {
          min-height: 200px;
        }

        .empty-state {
          text-align: center;
          padding: 48px 20px;
          color: #334155;
          background: #f8fafc;
          border: 1px dashed #e6eef8;
          border-radius: 10px;
        }

        .empty-icon {
          font-size: 40px;
          display: block;
          margin-bottom: 12px;
          color: #10b981;
        }

        .student-group {
          margin-bottom: 32px;
        }

        .matches-list {
          margin-top: 12px;
          border-top: 1px dashed #e6eef8;
          padding-top: 12px;
        }

        .match-row {
          margin-bottom: 12px;
          padding: 10px;
          background: #fafafa;
          border-radius: 8px;
          border: 1px solid #eef2ff;
        }

        .match-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 13px;
          color: #475569;
        }

        .match-texts {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .text-block {
          background: white;
          padding: 10px;
          border-radius: 6px;
          border: 1px solid #e6eef8;
          font-size: 14px;
          color: #0f172a;
        }
        }

        .student-name {
          font-size: 18px;
          color: #0f172a;
          margin-bottom: 14px;
          font-weight: 700;
        }

        .source-group {
          margin-left: 20px;
          margin-bottom: 20px;
        }

        .source-name {
          font-size: 15px;
          color: #334155;
          margin-bottom: 10px;
          font-weight: 700;
        }

        .match-card {
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 12px;
          transition: transform 0.2s;
        }

        .match-card:hover {
          transform: translateX(4px);
        }

        .match-sentence {
          margin: 0 0 12px 0;
          font-style: italic;
          line-height: 1.6;
          font-size: 15px;
        }

        .match-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .similarity {
          color: #475569;
          font-weight: 600;
        }

        .level-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .comparison-card {
          background: #ffffff;
          border: 1px solid #eef2ff;
          border-radius: 10px;
          padding: 18px;
          margin-bottom: 14px;
          transition: box-shadow 0.18s ease;
        }

        .comparison-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .comparison-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }

        .student-tag {
          background: #eef2ff;
          color: #3730a3;
          padding: 6px 12px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 13px;
        }

        .arrow {
          color: #9ca3af;
          font-size: 18px;
        }

        .similarity-text {
          margin: 0;
          color: #0f172a;
          font-size: 15px;
          font-weight: 600;
        }

          display: flex;
          gap: 32px;
        }

        .metric {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .metric-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.6px;
        }

        .metric-value {
          font-size: 18px;
          font-weight: 700;
          color: #1f2937;
        }
      `}</style>
    </div>
  );
}