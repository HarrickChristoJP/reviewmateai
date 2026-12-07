import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ReviewMate AI – Intelligent Code Review Assistant",
  description:
    "AI-powered code review platform. Detect bugs, identify security vulnerabilities, optimize performance, and ship cleaner code with streaming Gemini analysis.",
  keywords: [
    "AI code review",
    "static analysis",
    "security analysis",
    "Gemini AI",
    "developer tools",
    "ReviewMate AI",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060913] text-slate-200 selection:bg-violet-500/30 selection:text-violet-100">
        {children}
      </body>
    </html>
  );
}
