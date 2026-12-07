"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { oneDark } from "@codemirror/theme-one-dark";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import { javascript } from "@codemirror/lang-javascript";
import { cpp } from "@codemirror/lang-cpp";
import { go } from "@codemirror/lang-go";
import { php } from "@codemirror/lang-php";
import { EditorView } from "@codemirror/view";
import type { SupportedLanguage } from "@/types/review";

const ReactCodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] items-center justify-center rounded-xl border border-slate-800/80 bg-[#080d1a] text-xs text-slate-500">
      Loading syntax-highlighted editor...
    </div>
  ),
});

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language: SupportedLanguage;
  readOnly?: boolean;
  height?: string;
  placeholder?: string;
}

function getLanguageExtension(language: SupportedLanguage) {
  switch (language) {
    case "Java":
      return java();
    case "Python":
      return python();
    case "JavaScript":
      return javascript({ jsx: true });
    case "TypeScript":
      return javascript({ jsx: true, typescript: true });
    case "C":
    case "C++":
      return cpp();
    case "Go":
      return go();
    case "PHP":
      return php();
    default:
      return javascript();
  }
}

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  height = "380px",
  placeholder = "// Paste or write your source code here...",
}: CodeEditorProps) {
  const extensions = useMemo(
    () => [getLanguageExtension(language), EditorView.lineWrapping],
    [language]
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#080d1a] focus-within:border-violet-500/60 focus-within:ring-1 focus-within:ring-violet-500/30 transition-colors">
      <ReactCodeMirror
        value={value}
        height={height}
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        readOnly={readOnly}
        editable={!readOnly}
        placeholder={placeholder}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: !readOnly,
          highlightActiveLine: !readOnly,
          foldGutter: true,
          autocompletion: !readOnly,
          bracketMatching: true,
          indentOnInput: true,
        }}
      />
    </div>
  );
}
