# ReviewMate AI – Intelligent Code Review Assistant

ReviewMate AI is a full-stack, AI-powered code review web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **CodeMirror**, and the **Google GenAI SDK (`@google/genai`)**. It provides real-time streaming code reviews, severity-ranked issue breakdowns, security and performance analysis, and syntax-highlighted corrected code.

---

## Features Implemented

- **Purpose-Built Code Review Workspace**:
  - Syntax-highlighted **CodeMirror** editor supporting **Java, Python, JavaScript, TypeScript, C, C++, Go, and PHP**.
  - 5 targeted review modes: **Complete Code Review**, **Bug Detection**, **Security Analysis**, **Performance Optimization**, and **Code Quality**.
  - Optional context input (`2,000` char limit) and live source code character counter (`15,000` char limit).
  - One-click **Java Sample** and **Python Sample** loaders, **Clear Code**, and `Ctrl+Enter` / `Cmd+Enter` keyboard shortcut.
- **Real-Time Server-to-Client Streaming**:
  - `POST /api/review` streams Gemini responses progressively to the client using `ReadableStream`.
  - Live streaming status indicator with **Stop Generation** (`AbortController`) support.
- **Structured Review Results Dashboard**:
  - **Overall Assessment** with quality score out of 100 (derived directly from AI output, or `Unavailable` if not determined) and issue counts by severity.
  - **Issue Breakdown** grouped into **Critical**, **High**, **Medium**, and **Low** cards with location, explanation, why it matters, and suggested fix.
  - **Performance Suggestions**, **Security Analysis**, and **Recommended Improvements** sections.
  - **Corrected Code** viewer in a read-only syntax-highlighted editor with **Copy Code**, **Copy Full Review**, and **Regenerate Review** actions.
  - Toggle between **Dashboard** view and **Markdown Stream** view.
- **Local Review History & UX**:
  - Stores recent reviews locally in `localStorage` for quick reload.
  - Toast notifications for copy and editor actions.
  - Responsive dark developer dashboard across desktop, tablet, and mobile.
- **Security & Validation**:
  - `GEMINI_API_KEY` is stored and used exclusively on the server.
  - Strict request validation (non-empty code, max 15,000 chars, valid language and review type) before calling Gemini.
  - Submitted code is never executed and is treated as untrusted input with prompt-injection boundaries.
  - Basic in-memory sliding-window rate limiting on `/api/review` (15 requests/minute per client IP; intended for single-instance protection, not distributed production rate limiting).

---

## Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React, `@uiw/react-codemirror`
- **Backend**: Next.js API Routes (Node.js runtime), `@google/genai`
- **Deployment**: Vercel, GitHub

---

## Project Folder Structure

```text
ReviewMate AI/
├── app/
│   ├── api/
│   │   └── review/
│   │       └── route.ts        # Streaming POST /api/review endpoint
│   ├── globals.css             # Dark theme & CodeMirror styling
│   ├── layout.tsx              # Root layout & Google Fonts (Inter, JetBrains Mono)
│   └── page.tsx                # Main application page
├── components/
│   ├── CodeEditor.tsx          # Syntax-highlighted CodeMirror wrapper
│   ├── FeaturesSection.tsx     # Feature overview grid
│   ├── Footer.tsx              # Application footer
│   ├── Hero.tsx                # Hero banner & highlights
│   ├── IssueCard.tsx           # Severity-ranked issue card
│   ├── LoadingState.tsx        # Streaming/loading/stop status bar
│   ├── Navbar.tsx              # Responsive navigation bar
│   ├── ReviewResults.tsx       # Structured dashboard & corrected code panel
│   └── ReviewWorkspace.tsx     # Main workspace, validation, streaming & history
├── lib/
│   ├── gemini.ts               # Server-only Gemini client & system prompt
│   ├── rate-limit.ts           # Basic in-memory rate limiter
│   ├── review-parser.ts        # Incremental markdown-to-dashboard parser
│   ├── samples.ts              # Java & Python sample snippets
│   └── validation.ts           # Shared request validation rules
├── types/
│   └── review.ts               # TypeScript interfaces & constants
├── .env.example                # Environment variable template
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

---

## Getting a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/apikey).
2. Sign in with your Google account.
3. Click **Create API Key** and copy the generated key.
4. Keep your key private — never commit `.env.local` or expose the key in frontend code.

---

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**:
   ```bash
   npm run build
   npm run start
   ```

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "feat: build ReviewMate AI full-stack code review application"
git branch -M main
git remote add origin https://github.com/<your-username>/reviewmate-ai.git
git push -u origin main
```

> Verify `.gitignore` excludes `.env.local` and `.env*.local` before pushing.

---

## Deploying to Vercel

1. Go to [vercel.com](https://vercel.com) and import your `reviewmate-ai` GitHub repository.
2. Framework Preset will be automatically detected as **Next.js**.
3. Under **Environment Variables**, add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your Google Gemini API key
4. Click **Deploy**.
5. Once deployed, test `/api/review` and streaming in the live application.
