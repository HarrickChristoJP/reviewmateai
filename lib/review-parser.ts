import type {
  IssueSeverity,
  ParsedReview,
  ReviewIssue,
} from "@/types/review";

function extractSection(markdown: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(
    `^##\\s+${escaped}\\s*\\n([\\s\\S]*?)(?=^##\\s+|$)`,
    "im"
  );
  const match = markdown.match(regex);
  return match ? match[1].trim() : "";
}

function extractBullets(sectionText: string): string[] {
  if (!sectionText) return [];
  const lines = sectionText.split("\n");
  const bullets: string[] = [];
  let current = "";

  for (const line of lines) {
    const bulletMatch = line.match(/^\s*[-*•]\s+(.*)$/);
    if (bulletMatch) {
      if (current) bullets.push(current.trim());
      current = bulletMatch[1];
    } else if (current && line.trim() && !line.trim().startsWith("#")) {
      current += " " + line.trim();
    }
  }
  if (current) bullets.push(current.trim());

  return bullets.filter(
    (b) =>
      b.length > 0 &&
      !/^(none|none noted|no performance issues|no specific security|no confirmed issues)/i.test(
        b
      )
  );
}

function parseSeverity(raw: string): IssueSeverity {
  const normalized = raw.toLowerCase();
  if (normalized.includes("critical")) return "Critical";
  if (normalized.includes("high")) return "High";
  if (normalized.includes("medium")) return "Medium";
  return "Low";
}

function parseIssues(issuesSection: string): ReviewIssue[] {
  if (!issuesSection) return [];

  const blocks = issuesSection.split(/(?=^###\s+)/m).filter((b) => b.trim().startsWith("###"));
  const issues: ReviewIssue[] = [];

  blocks.forEach((block, index) => {
    const headerMatch = block.match(/^###\s+(?:\[Severity:\s*(Critical|High|Medium|Low)\]\s*)?(.+)$/im);
    if (!headerMatch) return;

    const rawSeverity = headerMatch[1] || "";
    const title = headerMatch[2].replace(/^\[.*?\]\s*/, "").trim();

    const field = (label: string): string => {
      const re = new RegExp(
        `\\*\\*${label}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\s*[-*]\\s*\\*\\*[A-Za-z ]+:\\*\\*|$)`,
        "i"
      );
      const m = block.match(re);
      return m ? m[1].trim().replace(/\n+/g, " ") : "";
    };

    const severityMatch = block.match(/\*\*Severity:\*\*\s*(Critical|High|Medium|Low)/i);
    const severity = parseSeverity(rawSeverity || (severityMatch ? severityMatch[1] : "Low"));

    const location = field("Location");
    const description = field("Explanation") || field("Description");
    const whyItMatters = field("Why It Matters");
    const suggestedSolution = field("Suggested Solution") || field("Suggested Fix");

    if (title) {
      issues.push({
        id: `issue-${index}-${title.slice(0, 20).replace(/\W+/g, "-")}`,
        title,
        severity,
        location: location && !/^not specified$/i.test(location) ? location : undefined,
        description,
        whyItMatters,
        suggestedSolution,
      });
    }
  });

  return issues;
}

export function parseReviewMarkdown(markdown: string): ParsedReview {
  const overallSection = extractSection(markdown, "Overall Assessment");
  const positivesSection = extractSection(markdown, "Positive Aspects");
  const issuesSection = extractSection(markdown, "Issues Found");
  const performanceSection = extractSection(markdown, "Performance Suggestions");
  const securitySection = extractSection(markdown, "Security Analysis");
  const improvementsSection = extractSection(markdown, "Recommended Improvements");
  const correctedSection = extractSection(markdown, "Corrected Code");

  // Parse quality score only if explicitly present (never invent one)
  let qualityScore: number | null = null;
  const scoreMatch = overallSection.match(
    /(?:Quality\s*Score|Score)\s*:\s*\*{0,2}\s*(\d{1,3})\s*(?:\/\s*100)?/i
  );
  if (scoreMatch) {
    const parsed = Number.parseInt(scoreMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
      qualityScore = parsed;
    }
  }

  let summary = "";
  const summaryMatch = overallSection.match(
    /\*\*Summary:\*\*\s*([\s\S]*?)(?=\n\s*[-*]\s*\*\*|$)/i
  );
  if (summaryMatch) {
    summary = summaryMatch[1].trim();
  } else if (overallSection) {
    summary = overallSection
      .replace(/[-*]\s*\*\*Quality Score:\*\*.*$/im, "")
      .trim();
  }

  // Extract corrected code block
  let correctedCode = "";
  let correctedCodeExplanation = "";
  if (correctedSection) {
    const codeBlockMatch = correctedSection.match(/```[^\n]*\n([\s\S]*?)```/);
    if (codeBlockMatch) {
      correctedCode = codeBlockMatch[1].trimEnd();
      correctedCodeExplanation = correctedSection
        .replace(codeBlockMatch[0], "")
        .trim();
    } else {
      correctedCodeExplanation = correctedSection;
    }
  }

  return {
    qualityScore,
    summary,
    positives: extractBullets(positivesSection),
    issues: parseIssues(issuesSection),
    performanceSuggestions: extractBullets(performanceSection),
    securityAnalysis: extractBullets(securitySection),
    recommendedImprovements: extractBullets(improvementsSection),
    correctedCode,
    correctedCodeExplanation,
    rawMarkdown: markdown,
  };
}
