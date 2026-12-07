"use client";

import { Code2, Shield, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer
      id="about"
      className="border-t border-slate-800/80 bg-[#060913] py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 p-[1px]">
                <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#0a0f1d]">
                  <Code2 className="h-4 w-4 text-cyan-300" />
                </div>
              </div>
              <span className="text-base font-bold text-white">
                ReviewMate AI
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              An intelligent, purpose-built AI code review assistant designed to
              help developers ship reliable, secure, and maintainable software.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200">
              Architecture & Security
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-violet-400" />
                Server-side Gemini API integration (keys never exposed)
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                Real-time server-to-client response streaming
              </li>
              <li>Submitted code is never executed and is treated as untrusted input</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200">
              Supported Languages
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Java, Python, JavaScript, TypeScript, C, C++, Go, and PHP with
              syntax-highlighted editing and targeted review modes.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/70 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ReviewMate AI. Built with Next.js, Tailwind CSS & Google Gemini.</p>
          <p>Review results are AI-assisted guidance — always verify before deploying to production.</p>
        </div>
      </div>
    </footer>
  );
}
