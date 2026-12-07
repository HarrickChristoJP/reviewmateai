"use client";

import { CheckCircle2, Loader2, Sparkles, Square } from "lucide-react";
import type { ReviewStatus } from "@/types/review";

interface LoadingStateProps {
  status: ReviewStatus;
  onStop?: () => void;
}

export function LoadingState({ status, onStop }: LoadingStateProps) {
  if (status === "idle" || status === "error") return null;

  if (status === "submitting") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-sm text-violet-200">
        <div className="flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
          <span className="font-medium">Analyzing your code...</span>
        </div>
        {onStop && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop Generation
          </button>
        )}
      </div>
    );
  }

  if (status === "streaming") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
          </span>
          <Sparkles className="h-4 w-4 text-cyan-300" />
          <span className="font-medium">
            ReviewMate AI is reviewing your code...
          </span>
        </div>
        {onStop && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
          >
            <Square className="h-3 w-3 fill-current" />
            Stop Generation
          </button>
        )}
      </div>
    );
  }

  if (status === "completed") {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        <span className="font-medium">Code review completed.</span>
      </div>
    );
  }

  if (status === "stopped") {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-200">
        <Square className="h-3.5 w-3.5 fill-current text-amber-400" />
        <span className="font-medium">
          Generation stopped by user. Partial review is shown below.
        </span>
      </div>
    );
  }

  return null;
}
