"use client";

import {
  ArrowRight,
  Bug,
  Gauge,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const HERO_HIGHLIGHTS = [
  {
    icon: Bug,
    title: "Bug & Logic Detection",
    description: "Catch off-by-one errors, null dereferences, and subtle edge cases.",
    color: "text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
  {
    icon: ShieldCheck,
    title: "Security Analysis",
    description: "Spot injection flaws, unsafe patterns, and data exposure risks.",
    color: "text-violet-400",
    bg: "bg-violet-500/10 border-violet-500/20",
  },
  {
    icon: Gauge,
    title: "Performance Tuning",
    description: "Identify bottlenecks, redundant loops, and resource leaks.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: Zap,
    title: "Real-Time Streaming",
    description: "Watch structured reviews and corrected code stream live.",
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
];

export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-800/70 pt-14 pb-12 sm:pt-20 sm:pb-16"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600/20 via-blue-600/15 to-cyan-500/20 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#0c1222]/90 px-3.5 py-1.5 text-xs font-medium text-slate-300 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Powered by Google Gemini • Streaming Code Intelligence</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Write Better Code.{" "}
            <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Ship With Confidence.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Your intelligent AI code reviewer. Detect bugs, identify security
            vulnerabilities, improve performance, and write cleaner code in
            seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#workspace"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
            >
              Start Reviewing
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0c1222] px-6 py-3 text-sm font-semibold text-slate-200 transition-all hover:border-slate-600 hover:bg-slate-800/70"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Feature summary strip */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800/80 bg-[#0c1222]/80 p-4 transition-colors hover:border-slate-700"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.bg}`}
                  >
                    <Icon className={`h-4 w-4 ${item.color}`} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-100">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
