export const SUPPORTED_LANGUAGES = [
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "C",
  "C++",
  "Go",
  "PHP",
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const REVIEW_TYPES = [
  "Complete Code Review",
  "Bug Detection",
  "Security Analysis",
  "Performance Optimization",
  "Code Quality",
] as const;

export type ReviewType = (typeof REVIEW_TYPES)[number];

export type IssueSeverity = "Critical" | "High" | "Medium" | "Low";

export interface ReviewIssue {
  id: string;
  title: string;
  severity: IssueSeverity;
  location?: string;
  description: string;
  whyItMatters: string;
  suggestedSolution: string;
}

export interface ParsedReview {
  qualityScore: number | null;
  summary: string;
  positives: string[];
  issues: ReviewIssue[];
  performanceSuggestions: string[];
  securityAnalysis: string[];
  recommendedImprovements: string[];
  correctedCode: string;
  correctedCodeExplanation: string;
  rawMarkdown: string;
}

export interface ReviewRequestPayload {
  code: string;
  language: SupportedLanguage;
  reviewType: ReviewType;
  context?: string;
}

export interface ReviewHistoryItem {
  id: string;
  timestamp: number;
  language: SupportedLanguage;
  reviewType: ReviewType;
  codeSnippet: string;
  fullCode: string;
  context?: string;
  rawMarkdown: string;
  qualityScore: number | null;
  totalIssues: number;
}

export type ReviewStatus =
  | "idle"
  | "submitting"
  | "streaming"
  | "completed"
  | "stopped"
  | "error";
