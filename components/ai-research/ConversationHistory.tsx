"use client";

import { ChatMessage } from "@/types/ai-research";
import { ResearchReportCard } from "./ResearchReport";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Sparkles, Loader2 } from "lucide-react";

export function ConversationHistory({
  messages,
  isLoading,
}: {
  messages: ChatMessage[];
  isLoading: boolean;
}) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: "linear-gradient(135deg, #7c3aed 0%, #4f8ef7 100%)",
            boxShadow: "0 0 40px rgba(124, 58, 237, 0.3)",
          }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-[16px] font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
          AI Research Assistant
        </h3>
        <p className="text-[13px] text-center max-w-sm" style={{ color: "var(--text-secondary)" }}>
          Search for JIRA tickets, ask questions about your projects, or get intelligent insights across your work.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((msg) => (
        <div key={msg.id} className="flex gap-3">
          {msg.role === "user" ? (
            <UserAvatar initials="AR" color="#a855f7" size="sm" />
          ) : (
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f8ef7 100%)" }}
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                {msg.role === "user" ? "You" : "OpsDesk AI"}
              </span>
              <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            {msg.report ? (
              <ResearchReportCard report={msg.report} />
            ) : (
              <p className="text-[14px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {msg.content}
              </p>
            )}
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex gap-3">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f8ef7 100%)" }}
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex items-center gap-2 py-2">
            <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--accent-purple)" }} />
            <span className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
              Researching with JIRA data...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
