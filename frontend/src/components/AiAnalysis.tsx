// AiAnalysis.tsx
import type { AnalysisResult } from "../types/types";

interface AiAnalysisProps {
  data: AnalysisResult;
}

export default function AiAnalysis({ data }: AiAnalysisProps) {
  const getConfidenceColor = (confidence: string): string => {
    const lower = confidence.toLowerCase();
    if (lower.includes("high")) return "#ef4444";
    if (lower.includes("medium")) return "#f59e0b";
    return "#10b981";
  };

  const toNumberSafe = (v: any) => {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  };

  return (
    <div className="analysis-section">
      <h2>🤖 AI Usage Analysis</h2>
      <div className="analysis-grid">
        {data.ai_analysis.map((item, idx) => {
          const confidenceText = item.confidence || "Unknown";
          const color = getConfidenceColor(confidenceText);
          const circumference = 2 * Math.PI * 40;
          const aiPct = toNumberSafe(item.ai_percentage);
          const dashOffset = circumference - (aiPct / 100) * circumference;

          return (
            <div key={idx} className="analysis-card">
              <div className="card-header">
                <h3>{item.filename}</h3>
              </div>
              <div className="card-body">
                <div className="percentage-circle">
                  <svg width="120" height="120" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="40"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="40"
                      fill="none"
                      stroke={color}
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 60 60)"
                      style={{ transition: "stroke-dashoffset 1s ease" }}
                    />
                      <text
                      x="60"
                      y="68"
                      textAnchor="middle"
                      fontSize="24"
                      fontWeight="bold"
                      fill="#1a1a1a"
                    >
                      {aiPct}%
                    </text>
                  </svg>
                </div>
                <div 
                  className="confidence-badge" 
                  style={{ 
                    background: `${color}20`, 
                    color: color 
                  }}
                >
                  {confidenceText} Confidence
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .analysis-section {
          margin: 40px auto;
          max-width: 1200px;
          padding: 0 20px;
        }

        .analysis-section h2 {
          font-size: 28px;
          margin-bottom: 24px;
          color: #1a1a1a;
        }

        .analysis-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .analysis-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .analysis-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
        }

        .card-header {
          background: #f9fafb;
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
        }

        .card-header h3 {
          margin: 0;
          font-size: 16px;
          color: #374151;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .card-body {
          padding: 32px 24px;
          text-align: center;
        }

        .percentage-circle {
          margin-bottom: 20px;
          display: inline-block;
        }

        .confidence-badge {
          display: inline-block;
          padding: 8px 20px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}