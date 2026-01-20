// App.tsx
import { useState } from "react";
import FileUpload from "./components/FileUpload";
import AiAnalysis from "./components/AiAnalysis";
import Plagiarism from "./components/Plagiarism";
import type { AnalysisResult } from "./types/types";
import "./App.css";

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleResult = (data: AnalysisResult) => {
    setResult(data);
    setIsAnalyzing(false);
  };

  const handleAnalysisStart = () => {
    setIsAnalyzing(true);
  };

  const handleReset = () => {
    setResult(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-icon">🎓</div>
          <div className="header-text">
            <h1>AI-Based Assignment Evaluation System</h1>
            <p className="header-subtitle">
              Detect plagiarism and AI-generated content with advanced analysis
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {!isAnalyzing && !result && (
          <FileUpload 
            onResult={handleResult} 
            onAnalysisStart={handleAnalysisStart}
          />
        )}

        {isAnalyzing && !result && (
          <div className="analyzing-overlay">
            <div className="analyzing-card">
              <div className="spinner"></div>
              <h3>Analyzing Documents...</h3>
              <p>This may take a few moments</p>
            </div>
          </div>
        )}

        {result && (
          <div className="results-container">
            {result.ai_analysis.length === 0 ? (
              <div className="error-container">
                <h2>⚠️ Analysis Failed</h2>
                <p>Unable to complete the analysis. This could be due to:</p>
                <ul>
                  <li>Server timeout (analysis took too long)</li>
                  <li>Server error processing files</li>
                  <li>File format issues</li>
                  <li>Insufficient server resources</li>
                </ul>
                <button onClick={handleReset} className="reset-button">
                  <span className="reset-icon">🔄</span>
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <div className="results-header">
                  <h2>📊 Analysis Results</h2>
                  <button onClick={handleReset} className="reset-button">
                    <span className="reset-icon">🔄</span>
                    New Analysis
                  </button>
                </div>

                <AiAnalysis data={result} />
                <Plagiarism plagiarism={result.plagiarism} />

                {/* Summary Card */}
                <div className="summary-card">
                  <h3>📋 Summary</h3>
                  <div className="summary-grid">
                    <div className="summary-item">
                      <span className="summary-label">Files Analyzed</span>
                      <span className="summary-value">{result.ai_analysis.length}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Semantic Matches</span>
                      <span className="summary-value">
                        {result.plagiarism.semantic?.length || 0}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Structural Matches</span>
                      <span className="summary-value">
                        {result.plagiarism.structural?.length || 0}
                      </span>
                    </div>

                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2024 Assignment Evaluation System | Powered by AI</p>
      </footer>
    </div>
  );
}

export default App;