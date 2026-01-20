// types.ts
export interface SemanticMatch {
  sentence_1: string;
  sentence_2: string;
  similarity: number;
  level: "HIGH" | "MEDIUM" | "LOW";
}

export interface SemanticGrouped {
  [student: string]: {
    [source: string]: SemanticMatch[];
  };
}

export interface StructuralParagraphMatch {
  para_idx_1: number;
  para_idx_2: number;
  similarity: number;
  text_1: string;
  text_2: string;
}

export interface StructuralMatch {
  student_1: string;
  student_2: string;
  structural_similarity: number;
  matches?: StructuralParagraphMatch[];
}

export interface AiAnalysisItem {
  filename: string;
  ai_percentage: number;
  confidence: string;
}

export interface PlagiarismData {
  semantic: SemanticMatch[];
  semantic_grouped: SemanticGrouped;
  structural: StructuralMatch[];
}

export interface AnalysisResult {
  ai_analysis: AiAnalysisItem[];
  plagiarism: PlagiarismData;
}