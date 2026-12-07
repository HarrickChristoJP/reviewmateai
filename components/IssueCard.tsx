"use client";

import { AlertOctagon, AlertTriangle, Info, MapPin, Wrench } from "lucide-react";
import type { IssueSeverity, ReviewIssue } from "@/types/review";

const SEVERITY_STYLES: Record<
  IssueSeverity,
  {
    badge: string;
    border: string;
    icon: typeof AlertOctagon;
  }
> = {
  Critical: {
    badge: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    border: "border-rose-500/25 hover:border-rose-500/45",
    icon: AlertOctagon,
  },
  High: {
    badge: "border-orange-500/40 bg-orange-500/15 text-orange-300",
    border: "border-orange-500/25 hover:border-orange-500/45",
    icon: AlertTriangle,
  },
  Medium: {
    badge: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    border: "border-amber-500/25 hover:border-amber-500/45",
    icon: AlertTriangle,
  },
  Low: {
    badge: "border-sky-500/40 bg-sky-500/15 text-sky-300",
    border: "border-sky-500/25 hover:border-sky-500/45",
    icon: Info,
  },
};

interface IssueCardProps {
  issue: ReviewIssue;
}

export function IssueCard({ issue }: IssueCardProps) {
  const style = SEVERITY_STYLES[issue.severity];
  const Icon = style.icon;

  return (
    <article
      className={`rounded-xl border bg-[#0a101f] p-4 transition-colors ${style.border}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {issue.severity}
          </span>
          <h4 className="text-sm font-semibold text-slate-100">
            {issue.title}
          </h4>
        </div>

        {issue.location && (
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            <MapPin className="h-3 w-3 text-cyan-400" />
            {issue.location}
          </span>
        )}
      </div>

      {issue.description && (
        <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
          {issue.description}
        </p>
      )}

      {issue.whyItMatters && (
        <div className="mt-3 rounded-lg border border-slate-800/80 bg-[#070b15] px-3 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Why it matters
          </span>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
            {issue.whyItMatters}
          </p>
        </div>
      )}

      {issue.suggestedSolution && (
        <div className="mt-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <Wrench className="h-3 w-3" />
            Suggested Fix
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-200">
            {issue.suggestedSolution}
          </p>
        </div>
      )}
    </article>
  );
}
