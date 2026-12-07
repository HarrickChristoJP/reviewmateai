"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileText,
  Gauge,
  LayoutDashboard,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { parseReviewMarkdown } from "@/lib/review-parser";
import type {
  IssueSeverity,
  ReviewStatus,
  SupportedLanguage,
} from "@/types/review";
import { CodeEditor } from "./CodeEditor";
import { IssueCard } from "./IssueCard";
import { LoadingState } from "./LoadingState";

interface ReviewResultsProps {
  rawMarkdown: string;
  status: ReviewStatus;
  errorMessage: string | null;
  language: SupportedLanguage;
  onStop: () => void;
  onRegenerate: () => void;
  onNotify: (message: string) => void;
}

const SEVERITY_ORDER: IssueSeverity[] = ["Critical", "High", "Medium", "Low"];

export function ReviewResults({
  rawMarkdown,
  status,
  errorMessage,
  language,
  onStop,
  onRegenerate,
  onNotify,
}: ReviewResultsProps) {
  const [viewMode, setViewMode] = useState<"dashboard" | "raw">("dashboard");
  const [copiedType, setCopiedType] = useState<"code" | "review" | null>(null);

  const parsed = useMemo(() => parseReviewMarkdown(rawMarkdown), [rawMarkdown]);

  const counts = useMemo(() => {
    const map: Record<IssueSeverity, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    for (const issue of parsed.issues) {
      map[issue.severity] += 1;
    }
    return map;
  }, [parsed.issues]);

  const handleCopy = async (text: string, type: "code" | "review") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      onNotify(
        type === "code"
          ? "Corrected code copied to clipboard."
          : "Full code review copied to clipboard."
      );
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      onNotify("Unable to access clipboard. Please copy manually.");
    }
  };

  // Empty state
  if (status === "idle" && !rawMarkdown && !errorMessage) {
    return (
      <div className="flex h-full min-h-[540px] flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#0c1222]/90 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/15 to-cyan-500/15">
          <Sparkles className="h-7 w-7 text-cyan-300" />
        </div>
        <h3 className="mt-5 text-lg font-semibold text-white">
          Your code review will appear here.
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          Select a programming language, paste your source code or load a sample
          snippet, choose a review focus, and click{" "}
          <span className="font-medium text-slate-200">Review Code</span> to
          start real-time AI analysis.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2.5 text-left text-xs text-slate-400 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#080d1a] px-3 py-2">
            Quality Score
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#080d1a] px-3 py-2">
            Severity Breakdown
          </div>
          <div className="col-span-2 rounded-lg border border-slate-800 bg-[#080d1a] px-3 py-2 sm:col-span-1">
            Corrected Code
          </div>
        </div>
      </div>
    );
  }

  const isRunning = status === "submitting" || status === "streaming";

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-800/80 bg-[#0c1222]/90 p-4 sm:p-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("dashboard")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "dashboard"
                ? "bg-violet-500/20 text-violet-200 border border-violet-500/40"
                : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200 border border-transparent"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => setViewMode("raw")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "raw"
                ? "bg-violet-500/20 text-violet-200 border border-violet-500/40"
                : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200 border border-transparent"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Markdown Stream
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!rawMarkdown}
            onClick={() => handleCopy(rawMarkdown, "review")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#080d1a] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copiedType === "review" ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            Copy Full Review
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#080d1a] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate Review
          </button>
        </div>
      </div>

      {/* Loading / Streaming / Completed banner */}
      <LoadingState status={status} onStop={onStop} />

      {/* Error banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div className="flex-1">
            <p className="font-semibold text-rose-100">Review Error</p>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-200/90">
              {errorMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={onRegenerate}
            className="shrink-0 rounded-lg border border-rose-400/40 bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30"
          >
            Retry
          </button>
        </div>
      )}

      {/* Raw Stream View */}
      {viewMode === "raw" && rawMarkdown && (
        <div className="max-h-[680px] overflow-y-auto rounded-xl border border-slate-800 bg-[#080d1a] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-200">
          {rawMarkdown}
        </div>
      )}

      {/* Structured Dashboard View */}
      {viewMode === "dashboard" && rawMarkdown && (
        <div className="space-y-5">
          {/* Overall Assessment */}
          <section className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Overall Assessment
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {parsed.summary ||
                    (isRunning
                      ? "Streaming assessment summary..."
                      : "See full review details below.")}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 min-w-[110px]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                  Quality Score
                </span>
                {parsed.qualityScore !== null ? (
                  <span className="mt-0.5 text-2xl font-bold text-white">
                    {parsed.qualityScore}
                    <span className="text-xs font-normal text-slate-400">
                      /100
                    </span>
                  </span>
                ) : (
                  <span className="mt-1 text-xs font-medium text-slate-400">
                    {isRunning ? "Calculating..." : "Unavailable"}
                  </span>
                )}
              </div>
            </div>

            {/* Issue Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-lg border border-slate-800 bg-[#0c1222] p-2.5 text-center">
                <div className="text-[11px] text-slate-400">Total Issues</div>
                <div className="mt-0.5 text-lg font-bold text-white">
                  {parsed.issues.length}
                </div>
              </div>
              <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-2.5 text-center">
                <div className="text-[11px] text-rose-300">Critical</div>
                <div className="mt-0.5 text-lg font-bold text-rose-200">
                  {counts.Critical}
                </div>
              </div>
              <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-2.5 text-center">
                <div className="text-[11px] text-orange-300">High</div>
                <div className="mt-0.5 text-lg font-bold text-orange-200">
                  {counts.High}
                </div>
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-center">
                <div className="text-[11px] text-amber-300">Medium</div>
                <div className="mt-0.5 text-lg font-bold text-amber-200">
                  {counts.Medium}
                </div>
              </div>
              <div className="col-span-2 rounded-lg border border-sky-500/20 bg-sky-500/5 p-2.5 text-center sm:col-span-1">
                <div className="text-[11px] text-sky-300">Low</div>
                <div className="mt-0.5 text-lg font-bold text-sky-200">
                  {counts.Low}
                </div>
              </div>
            </div>

            {/* Positive Aspects */}
            {parsed.positives.length > 0 && (
              <div className="mt-4 border-t border-slate-800/80 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Positive Aspects
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {parsed.positives.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Issue Breakdown by Severity */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Issue Breakdown
            </h3>
            {SEVERITY_ORDER.map((severity) => {
              const items = parsed.issues.filter(
                (i) => i.severity === severity
              );
              return (
                <div
                  key={severity}
                  className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      {severity} Issues
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                      {items.length}
                    </span>
                  </div>

                  {items.length > 0 ? (
                    <div className="mt-3 space-y-2.5">
                      {items.map((issue) => (
                        <IssueCard key={issue.id} issue={issue} />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      {isRunning
                        ? `Checking for ${severity.toLowerCase()} issues...`
                        : `No ${severity.toLowerCase()} issues found.`}
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          {/* Performance & Security */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
                <Gauge className="h-4 w-4" />
                Performance Suggestions
              </div>
              {parsed.performanceSuggestions.length > 0 ? (
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                  {parsed.performanceSuggestions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-xs text-slate-500">
                  {isRunning
                    ? "Evaluating performance characteristics..."
                    : "No specific performance suggestions."}
                </p>
              )}
            </section>

            <section className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-violet-300">
                <ShieldAlert className="h-4 w-4" />
                Security Analysis
              </div>
              {parsed.securityAnalysis.length > 0 ? (
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                  {parsed.securityAnalysis.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-xs text-slate-500">
                  {isRunning
                    ? "Analyzing security posture..."
                    : "No specific security vulnerabilities noted."}
                </p>
              )}
            </section>
          </div>

          {/* Recommended Improvements */}
          {parsed.recommendedImprovements.length > 0 && (
            <section className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-4">
              <h3 className="text-sm font-semibold text-white">
                Recommended Improvements
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-300">
                {parsed.recommendedImprovements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Corrected Code */}
          <section className="rounded-xl border border-slate-800/80 bg-[#080d1a] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Code2 className="h-4 w-4 text-emerald-400" />
                Corrected Code
              </div>
              <button
                type="button"
                disabled={!parsed.correctedCode}
                onClick={() => handleCopy(parsed.correctedCode, "code")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0c1222] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedType === "code" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy Code
              </button>
            </div>

            {parsed.correctedCode ? (
              <>
                <CodeEditor
                  value={parsed.correctedCode}
                  language={language}
                  readOnly
                  height="280px"
                />
                {parsed.correctedCodeExplanation && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {parsed.correctedCodeExplanation}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500">
                {isRunning
                  ? "Generating corrected code..."
                  : parsed.correctedCodeExplanation ||
                    "No code changes required."}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
