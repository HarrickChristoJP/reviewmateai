"use client";

import {
  Code2,
  Cpu,
  History,
  Layers,
  Lock,
  Terminal,
} from "lucide-react";

const FEATURES = [
  {
    icon: Terminal,
    title: "8 Supported Languages",
    description:
      "Syntax-highlighted editing and language-aware analysis for Java, Python, JavaScript, TypeScript, C, C++, Go, and PHP.",
  },
  {
    icon: Layers,
    title: "5 Targeted Review Modes",
    description:
      "Switch between Complete Code Review, Bug Detection, Security Analysis, Performance Optimization, and Code Quality.",
  },
  {
    icon: Cpu,
    title: "Genuine Streaming Responses",
    description:
      "Server-to-client streaming delivers findings as they are generated, with instant Stop Generation control.",
  },
  {
    icon: Lock,
    title: "Security-First Backend",
    description:
      "API credentials stay strictly on the server. Submitted code is never executed and is isolated as untrusted input.",
  },
  {
    icon: Code2,
    title: "Corrected Code & One-Click Copy",
    description:
      "Inspect refactored code in a syntax-highlighted viewer and copy either the corrected code or the full review.",
  },
  {
    icon: History,
    title: "Local Review History",
    description:
      "Automatically saves recent code reviews in your browser's localStorage so you can revisit past analyses anytime.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-t border-slate-800/70 bg-[#070b15] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Built for Developers
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Everything You Need for Confident Code Reviews
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Purpose-built around real engineering workflows — from severity-ranked
            issue breakdowns to actionable fixes.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group rounded-2xl border border-slate-800/80 bg-[#0c1222] p-6 transition-all hover:border-violet-500/40 hover:bg-[#0f172a]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/10 text-violet-300 transition-colors group-hover:border-cyan-500/35 group-hover:bg-cyan-500/10 group-hover:text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
