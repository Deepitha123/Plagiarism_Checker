// HighlightedComparison.tsx
interface HighlightedComparisonProps {
  student1: string;
  student2: string;
  sentence1: string;
  sentence2: string;
  similarity: number;
  level: "HIGH" | "MEDIUM" | "LOW";
}

const colorMap = {
  HIGH: { bg: "#fee2e2", border: "#ef4444", text: "#991b1b" },
  MEDIUM: { bg: "#fef3c7", border: "#f59e0b", text: "#92400e" },
  LOW: { bg: "#f3f4f6", border: "#9ca3af", text: "#374151" }
};

export default function HighlightedComparison({
  student1,
  student2,
  sentence1,
  sentence2,
  similarity,
  level
}: HighlightedComparisonProps) {
  const colors = colorMap[level];

  return (
    <div className="highlighted-comparison">
      <div className="comparison-header">
        <span className="student-badge" style={{ background: colors.border, color: "white" }}>
          {student1}
        </span>
        <span className="vs-icon">vs</span>
        <span className="student-badge" style={{ background: colors.border, color: "white" }}>
          {student2}
        </span>
      </div>

      <div 
        className="comparison-body"
        style={{
          background: colors.bg,
          borderLeft: `4px solid ${colors.border}`
        }}
      >
        <div className="sentence-block">
          <label className="sentence-label">{student1}:</label>
          <p className="sentence-text">{sentence1}</p>
        </div>

        <div className="sentence-block">
          <label className="sentence-label">{student2}:</label>
          <p className="sentence-text">{sentence2}</p>
        </div>

        <div className="similarity-footer">
          <div className="similarity-bar-container">
            <div 
              className="similarity-bar"
              style={{
                width: `${similarity * 100}%`,
                background: colors.border
              }}
            />
          </div>
          <div className="similarity-info">
            <span className="similarity-percentage">
              {(similarity * 100).toFixed(1)}% Similar
            </span>
            <span 
              className="level-tag"
              style={{
                background: colors.border,
                color: "white"
              }}
            >
              {level}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .highlighted-comparison {
          margin-bottom: 20px;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .highlighted-comparison:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .comparison-header {
          background: #1f2937;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .student-badge {
          padding: 6px 16px;
          border-radius: 6px;
          font-weight: 600;
          font-size: 14px;
        }

        .vs-icon {
          color: #9ca3af;
          font-weight: 700;
          font-size: 12px;
          text-transform: uppercase;
        }

        .comparison-body {
          padding: 20px;
        }

        .sentence-block {
          margin-bottom: 16px;
        }

        .sentence-block:last-of-type {
          margin-bottom: 20px;
        }

        .sentence-label {
          display: block;
          font-weight: 600;
          color: #374151;
          margin-bottom: 6px;
          font-size: 14px;
        }

        .sentence-text {
          margin: 0;
          font-style: italic;
          color: #1f2937;
          line-height: 1.6;
          padding-left: 12px;
          border-left: 3px solid rgba(0, 0, 0, 0.1);
        }

        .similarity-footer {
          padding-top: 16px;
          border-top: 1px solid rgba(0, 0, 0, 0.1);
        }

        .similarity-bar-container {
          background: rgba(0, 0, 0, 0.1);
          height: 8px;
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .similarity-bar {
          height: 100%;
          transition: width 0.6s ease;
          border-radius: 4px;
        }

        .similarity-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .similarity-percentage {
          font-weight: 600;
          color: #374151;
          font-size: 15px;
        }

        .level-tag {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }
      `}</style>
    </div>
  );
}