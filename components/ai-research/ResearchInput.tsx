"use client";

import { useState } from "react";
import { Search, Send } from "lucide-react";
import { SearchMode } from "@/types/ai-research";

const modes: { key: SearchMode; label: string }[] = [
  { key: "ticket", label: "Ticket ID" },
  { key: "semantic", label: "Semantic" },
  { key: "question", label: "Question" },
];

const placeholders: Record<SearchMode, string> = {
  ticket: "Enter a ticket ID (e.g. OPS-241)...",
  semantic: "Search tickets by description...",
  question: "Ask anything about your JIRA tickets...",
};

export function ResearchInput({
  onSubmit,
  isLoading,
}: {
  onSubmit: (query: string, mode: SearchMode) => void;
  isLoading: boolean;
}) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("question");

  const handleSubmit = () => {
    if (!query.trim() || isLoading) return;
    onSubmit(query.trim(), mode);
    setQuery("");
  };

  return (
    <div className="mb-6">
      {/* Mode toggle pills */}
      <div className="flex gap-1.5 mb-3">
        {modes.map((m) => (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium transition-all duration-150"
            style={{
              background: mode === m.key ? "var(--accent-purple)" : "var(--bg-input)",
              color: mode === m.key ? "#ffffff" : "var(--text-secondary)",
              border: `1px solid ${mode === m.key ? "var(--accent-purple)" : "var(--border-default)"}`,
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Search input */}
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-xl"
        style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border-default)",
        }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: "var(--text-muted)" }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder={placeholders[mode]}
          className="flex-1 bg-transparent text-[14px] outline-none"
          style={{ color: "var(--text-primary)" }}
          disabled={isLoading}
        />
        <button
          onClick={handleSubmit}
          disabled={!query.trim() || isLoading}
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 disabled:opacity-30"
          style={{
            background: "linear-gradient(135deg, #7c3aed 0%, #4f8ef7 100%)",
          }}
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
