// FileUpload.tsx
import { useState } from "react";
import type { AnalysisResult } from "../types/types";

interface FileUploadProps {
  onResult: (data: AnalysisResult) => void;
  onAnalysisStart: () => void;
}

export default function FileUpload({ onResult, onAnalysisStart }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [driveLink, setDriveLink] = useState("");
  const [driveLoading, setDriveLoading] = useState(false);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    // Append new files to existing files instead of replacing
    setFiles((prevFiles) => {
      const fileNames = new Set(prevFiles.map(f => f.name));
      const newFiles = selectedFiles.filter(f => !fileNames.has(f.name));
      return [...prevFiles, ...newFiles];
    });
    setError(null);
  };

  const removeFile = (indexToRemove: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, idx) => idx !== indexToRemove));
  };

  const clearAllFiles = () => {
    setFiles([]);
    setError(null);
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files || []);
    if (droppedFiles.length > 0) {
      setFiles(droppedFiles);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (files.length < 2) {
      setError("Please select at least TWO files for plagiarism analysis");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    setLoading(true);
    setError(null);
    onAnalysisStart();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minute timeout

      const res = await fetch("http://127.0.0.1:8000/upload/", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `Server error: ${res.status}`);
      }

      onResult(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Upload failed";
      setError(errorMessage);
      console.error("Upload error:", err);
      setLoading(false);
      // Reset analysis state so UI shows error
      onResult({ ai_analysis: [], plagiarism: { semantic: [], semantic_grouped: {}, structural: [] } });
    } finally {
      setLoading(false);
    }
  };

  const handleDriveUpload = async () => {
  if (!driveLink.trim()) {
    setError("Please paste a Google Drive folder link");
    return;
  }

  setDriveLoading(true);
  setError(null);
  onAnalysisStart();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 300000);

    const res = await fetch("http://127.0.0.1:8000/upload/drive", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ drive_link: driveLink }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Drive upload failed");
    }

    onResult(data);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Drive upload failed");
    onResult({
      ai_analysis: [],
      plagiarism: {
        semantic: [],
        semantic_grouped: {},
        structural: [],
      },
    });
  } finally {
    setDriveLoading(false);
  }
};


  return (
    <div className="upload-container">
      <div className="upload-card">
        <div className="header-section">
          <h2>📄 Plagiarism Detection System</h2>
          <p className="subtitle">Upload multiple files to analyze for plagiarism and AI-generated content</p>
        </div>

        <div
          className={`file-input-wrapper ${dragActive ? "drag-active" : ""}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <label htmlFor="file-input" className="file-label">
            {dragActive ? (
              <span className="drag-text">📥 Drop your files here</span>
            ) : files.length > 0 ? (
              <span className="file-text">
                📂 {files.length} file(s) selected
                <br />
                <span className="file-hint-small">Click or drag to add more</span>
              </span>
            ) : (
              <span>
                <span className="drag-icon">📁</span>
                <span className="drag-text">Drag and drop files here</span>
                <br />
                <span className="or-text">or</span>
                <br />
                <span className="click-text">Click to browse</span>
                <br />
                <span className="file-hint">(Supports .txt, .pdf, .doc, .docx)</span>
              </span>
            )}
          </label>
          <input
            id="file-input"
            type="file"
            multiple
            accept=".txt,.pdf,.doc,.docx"
            onChange={handleFileChange}
            className="file-input"
            aria-label="Upload files for analysis"
          />
        </div>

        {files.length > 0 && (
          <div className="file-list">
            <div className="file-list-header">
              <h4>📋 Selected Files ({files.length})</h4>
              <button 
                onClick={clearAllFiles}
                className="clear-all-btn"
                type="button"
                title="Clear all files"
              >
                🗑️ Clear All
              </button>
            </div>
            <ul>
              {files.map((file, idx) => (
                <li key={idx} className="file-item">
                  <div className="file-info">
                    <span className="file-icon">📎</span>
                    <div className="file-details">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(idx)}
                    className="remove-btn"
                    type="button"
                    title="Remove this file"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && (
          <div className="error-message" role="alert">
            ⚠️ {error}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || files.length === 0}
          className="upload-button"
          aria-busy={loading}
        >
          {loading ? "🔄 Analyzing..." : `🚀 Evaluate ${files.length > 0 ? `(${files.length})` : ""}`}
        </button>
        {/* ───────── Google Drive Upload Section ───────── */}
<div style={{ marginTop: "32px" }}>
  <h3 style={{ marginBottom: "10px",color: "#0d0404ff", fontWeight: 600 }}>
    🔗 Upload via Google Drive
  </h3>

  <p style={{ fontSize: "14px", color: "#666", marginBottom: "12px" }}>
    Paste a Google Drive <b>folder link</b> (shared as “Anyone with link → Viewer”)
  </p>

  <input
    type="text"
    placeholder="https://drive.google.com/drive/folders/..."
    value={driveLink}
    onChange={(e) => setDriveLink(e.target.value)}
    style={{
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      border: "1px solid #ccc",
      marginBottom: "12px",
      fontSize: "14px",
    }}
  />

  <button
    onClick={handleDriveUpload}
    disabled={driveLoading || !driveLink.trim()}
    className="upload-button"
    aria-busy={driveLoading}
  >
    {driveLoading ? "🔄 Fetching from Drive..." : "🚀 Evaluate Drive Folder"}
  </button>
</div>

      </div>

      <style>{`
        .upload-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 40px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        }

        .upload-card {
          background: white;
          border-radius: 20px;
          padding: 48px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          max-width: 700px;
          width: 100%;
          animation: slideUp 0.5s ease-out;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .header-section {
          margin-bottom: 32px;
          text-align: center;
        }

        h2 {
          margin: 0 0 12px 0;
          color: #1a1a1a;
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          color: #666;
          margin: 0;
          font-size: 15px;
          line-height: 1.5;
        }

        .file-input-wrapper {
          position: relative;
          margin-bottom: 28px;
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .file-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(135deg, #f5f7fa 0%, #f0f4f8 100%);
          border: 3px dashed #cbd5e1;
          border-radius: 12px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .file-label:hover {
          background: linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%);
          border-color: #667eea;
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.1);
        }

        .file-input-wrapper.drag-active .file-label {
          background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%);
          border-color: #667eea;
          box-shadow: 0 12px 32px rgba(102, 126, 234, 0.2);
          transform: scale(1.02);
        }

        .drag-icon {
          font-size: 48px;
          margin-bottom: 16px;
          display: block;
        }

        .drag-text {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          display: block;
        }

        .file-text {
          font-size: 16px;
          color: #333;
          display: block;
          font-weight: 600;
        }

        .or-text {
          color: #999;
          font-size: 14px;
          margin: 8px 0;
          display: block;
        }

        .click-text {
          font-size: 16px;
          font-weight: 600;
          color: #667eea;
          text-decoration: underline;
          display: block;
        }

        .file-hint {
          display: block;
          font-size: 13px;
          color: #999;
          font-weight: 500;
          margin-top: 12px;
        }

        .file-hint-small {
          display: block;
          font-size: 12px;
          color: #999;
          margin-top: 6px;
          font-weight: 500;
        }

        .file-input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
          overflow: hidden;
        }

        .file-list {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          padding: 24px;
          border-radius: 12px;
          margin-bottom: 24px;
          border: 2px solid #e2e8f0;
        }

        .file-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .file-list h4 {
          margin: 0;
          font-size: 16px;
          color: #1a1a1a;
          font-weight: 600;
        }

        .clear-all-btn {
          background: #fee;
          color: #c33;
          border: 1px solid #fcc;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s;
        }

        .clear-all-btn:hover {
          background: #fdd;
          border-color: #c22;
        }

        .file-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .file-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 16px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          transition: all 0.2s;
        }

        .file-item:hover {
          background: #fafbfc;
          border-color: #cbd5e1;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
        }

        .file-icon {
          font-size: 20px;
          flex-shrink: 0;
        }

        .file-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .file-name {
          color: #1a1a1a;
          font-size: 14px;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-size {
          color: #999;
          font-size: 12px;
          margin-top: 2px;
        }

        .remove-btn {
          background: #fee;
          color: #c33;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 16px;
          font-weight: 600;
          transition: all 0.2s;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .remove-btn:hover {
          background: #fdd;
          transform: scale(1.1);
        }

        .error-message {
          background: linear-gradient(135deg, #fee 0%, #fdd 100%);
          color: #c33;
          padding: 14px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 14px;
          border-left: 4px solid #c33;
          font-weight: 500;
        }

        .upload-button {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
        }

        .upload-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(102, 126, 234, 0.3);
        }

        .upload-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .upload-button:disabled {
          background: linear-gradient(135deg, #cbd5e1 0%, #a0aec0 100%);
          cursor: not-allowed;
          box-shadow: none;
        }

        @media (max-width: 480px) {
          .upload-card {
            padding: 32px 20px;
          }

          h2 {
            font-size: 24px;
          }

          .file-label {
            padding: 32px 16px;
          }

          .drag-icon {
            font-size: 36px;
          }

          .drag-text {
            font-size: 16px;
          }
        }
      `}</style>
    </div>
  );
}