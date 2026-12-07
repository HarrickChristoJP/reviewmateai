"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Clock,
  Eraser,
  FileCode2,
  Play,
  Sparkles,
  Trash2,
} from "lucide-react";
import { parseReviewMarkdown } from "@/lib/review-parser";
import { SAMPLE_CODES } from "@/lib/samples";
import { MAX_CODE_LENGTH, MAX_CONTEXT_LENGTH } from "@/lib/validation";
import {
  REVIEW_TYPES,
  SUPPORTED_LANGUAGES,
  type ReviewHistoryItem,
  type ReviewStatus,
  type ReviewType,
  type SupportedLanguage,
} from "@/types/review";
import { CodeEditor } from "./CodeEditor";
import { ReviewResults } from "./ReviewResults";

const HISTORY_STORAGE_KEY = "reviewmate_history_v1";
const MAX_HISTORY_ITEMS = 10;

export function ReviewWorkspace() {
  const [language, setLanguage] = useState<SupportedLanguage>("Java");
  const [reviewType, setReviewType] = useState<ReviewType>(
    "Complete Code Review"
  );
  const [context, setContext] = useState("");
  const [code, setCode] = useState("");

  const [status, setStatus] = useState<ReviewStatus>("idle");
  const [rawMarkdown, setRawMarkdown] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<ReviewHistoryItem[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ReviewHistoryItem[];
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage data
    }
  }, []);

  const saveToHistory = useCallback(
    (finalMarkdown: string, submittedCode: string, lang: SupportedLanguage, type: ReviewType, ctx: string) => {
      try {
        const parsed = parseReviewMarkdown(finalMarkdown);
        const entry: ReviewHistoryItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          language: lang,
          reviewType: type,
          codeSnippet: submittedCode.trim().slice(0, 80),
          fullCode: submittedCode,
          context: ctx || undefined,
          rawMarkdown: finalMarkdown,
          qualityScore: parsed.qualityScore,
          totalIssues: parsed.issues.length,
        };

        setHistory((prev) => {
          const next = [entry, ...prev].slice(0, MAX_HISTORY_ITEMS);
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
          return next;
        });
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  const handleLoadSample = (sampleKey: "Java" | "Python") => {
    const sample = SAMPLE_CODES[sampleKey];
    setLanguage(sample.language);
    setCode(sample.code);
    setContext(sample.context);
    setErrorMessage(null);
    showToast(`Loaded ${sample.label}`);
  };

  const handleClearCode = () => {
    setCode("");
    setContext("");
    setErrorMessage(null);
    showToast("Editor cleared.");
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStatus("stopped");
    showToast("Review generation stopped.");
  };

  const runReview = async () => {
    if (status === "submitting" || status === "streaming") return;

    // Frontend validation
    if (!code.trim()) {
      setErrorMessage(
        "Source code cannot be empty. Please paste some code or insert a sample before submitting."
      );
      setStatus("error");
      return;
    }

    if (code.length > MAX_CODE_LENGTH) {
      setErrorMessage(
        `Source code exceeds the maximum limit of ${MAX_CODE_LENGTH.toLocaleString()} characters (currently ${code.length.toLocaleString()}). Please shorten your snippet.`
      );
      setStatus("error");
      return;
    }

    setErrorMessage(null);
    setRawMarkdown("");
    setStatus("submitting");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          reviewType,
          context: context.trim() || undefined,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let serverError = `Request failed with status ${response.status}.`;
        try {
          const data = (await response.json()) as { error?: string };
          if (data?.error) serverError = data.error;
        } catch {
          // Keep fallback message
        }
        setErrorMessage(serverError);
        setStatus("error");
        abortControllerRef.current = null;
        return;
      }

      if (!response.body) {
        setErrorMessage("No response stream received from server.");
        setStatus("error");
        abortControllerRef.current = null;
        return;
      }

      setStatus("streaming");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value, { stream: true });
        accumulated += chunkText;

        const errorMarker = "[REVIEWMATE_ERROR]:";
        if (accumulated.includes(errorMarker)) {
          const [cleanPart, errPart] = accumulated.split(errorMarker);
          setRawMarkdown(cleanPart.trim());
          setErrorMessage(
            errPart.trim() || "Streaming interrupted by an AI service error."
          );
          setStatus("error");
          abortControllerRef.current = null;
          return;
        }

        setRawMarkdown(accumulated);
      }

      const finalChunk = decoder.decode();
      if (finalChunk) {
        accumulated += finalChunk;
        setRawMarkdown(accumulated);
      }

      setStatus("completed");
      saveToHistory(accumulated, code, language, reviewType, context.trim());
      showToast("Code review completed.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setStatus("stopped");
        return;
      }
      setErrorMessage(
        "Network error while contacting ReviewMate AI. Please check your connection and try again."
      );
      setStatus("error");
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleLoadHistoryItem = (item: ReviewHistoryItem) => {
    if (status === "submitting" || status === "streaming") return;
    setLanguage(item.language);
    setReviewType(item.reviewType);
    setCode(item.fullCode);
    setContext(item.context ?? "");
    setRawMarkdown(item.rawMarkdown);
    setErrorMessage(null);
    setStatus("completed");
    showToast("Loaded review from local history.");
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    showToast("Review history cleared.");
  };

  const isRunning = status === "submitting" || status === "streaming";
  const isOverLimit = code.length > MAX_CODE_LENGTH;

  return (
    <section id="workspace" className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-[#0d1526]/95 px-4 py-2.5 text-xs font-medium text-cyan-100 shadow-xl shadow-black/40 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            {toast}
          </div>
        )}

        {/* Section Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Code Review Workspace
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Paste your code, select a review mode, and get instant streaming
              insights.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Load sample:</span>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => handleLoadSample("Java")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0c1222] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-violet-500/50 hover:text-white disabled:opacity-40"
            >
              <FileCode2 className="h-3.5 w-3.5 text-violet-400" />
              Java Sample
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => handleLoadSample("Python")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0c1222] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-white disabled:opacity-40"
            >
              <FileCode2 className="h-3.5 w-3.5 text-cyan-400" />
              Python Sample
            </button>
          </div>
        </div>

        {/* Main 2-column workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Controls & Code Editor */}
          <div
            className="flex flex-col gap-4 rounded-2xl border border-slate-800/80 bg-[#0c1222]/90 p-4 sm:p-5 lg:col-span-6"
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                void runReview();
              }
            }}
          >
            {/* Dropdowns */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="language-select"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Programming Language
                </label>
                <select
                  id="language-select"
                  value={language}
                  disabled={isRunning}
                  onChange={(e) =>
                    setLanguage(e.target.value as SupportedLanguage)
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080d1a] px-3 py-2.5 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 disabled:opacity-60"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="review-type-select"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Review Type
                </label>
                <select
                  id="review-type-select"
                  value={reviewType}
                  disabled={isRunning}
                  onChange={(e) => setReviewType(e.target.value as ReviewType)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080d1a] px-3 py-2.5 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 disabled:opacity-60"
                >
                  {REVIEW_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Context */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="context-input"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Additional Context{" "}
                  <span className="font-normal lowercase text-slate-500">
                    (optional)
                  </span>
                </label>
                <span className="text-[11px] text-slate-500">
                  {context.length}/{MAX_CONTEXT_LENGTH}
                </span>
              </div>
              <input
                id="context-input"
                type="text"
                maxLength={MAX_CONTEXT_LENGTH}
                disabled={isRunning}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., Spring Boot service handling user authentication..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#080d1a] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 disabled:opacity-60"
              />
            </div>

            {/* Code Editor */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Source Code
                </span>
                <span
                  className={`font-mono text-xs ${
                    isOverLimit
                      ? "font-semibold text-rose-400"
                      : code.length > MAX_CODE_LENGTH * 0.85
                      ? "text-amber-400"
                      : "text-slate-400"
                  }`}
                >
                  {code.length.toLocaleString()} /{" "}
                  {MAX_CODE_LENGTH.toLocaleString()} chars
                </span>
              </div>

              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                readOnly={isRunning}
                height="390px"
              />

              {isOverLimit && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Code exceeds the {MAX_CODE_LENGTH.toLocaleString()} character
                  maximum.
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={isRunning || (!code && !context)}
                onClick={handleClearCode}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#080d1a] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Eraser className="h-4 w-4" />
                Clear Code
              </button>

              <div className="flex items-center gap-3">
                <span className="hidden text-[11px] text-slate-500 sm:inline">
                  Ctrl + Enter
                </span>
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={runReview}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isRunning ? "Reviewing..." : "Review Code"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Review Results */}
          <div className="lg:col-span-6">
            <ReviewResults
              rawMarkdown={rawMarkdown}
              status={status}
              errorMessage={errorMessage}
              language={language}
              onStop={handleStop}
              onRegenerate={runReview}
              onNotify={showToast}
            />
          </div>
        </div>

        {/* Local Review History */}
        {history.length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-800/80 bg-[#0c1222]/80 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Clock className="h-4 w-4 text-cyan-400" />
                Recent Local Reviews
              </div>
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#080d1a] px-2.5 py-1 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isRunning}
                  onClick={() => handleLoadHistoryItem(item)}
                  className="flex flex-col items-start rounded-xl border border-slate-800 bg-[#080d1a] p-3 text-left transition-colors hover:border-violet-500/40 hover:bg-[#0f172a] disabled:opacity-50"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
                      {item.language}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="mt-2 w-full truncate font-mono text-xs text-slate-300">
                    {item.codeSnippet}
                  </p>
                  <div className="mt-2 flex w-full items-center justify-between text-[11px] text-slate-400">
                    <span>{item.reviewType}</span>
                    <span>
                      {item.qualityScore !== null
                        ? `${item.qualityScore}/100`
                        : `${item.totalIssues} issues`}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
