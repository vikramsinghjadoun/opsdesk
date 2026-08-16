"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ResearchInput } from "@/components/ai-research/ResearchInput";
import { ConversationHistory } from "@/components/ai-research/ConversationHistory";
import { ChatMessage, SearchMode, ResearchReport } from "@/types/ai-research";

export default function AIResearchPage() {
  return (
    <Suspense>
      <AIResearchContent />
    </Suspense>
  );
}

function AIResearchContent() {
  const searchParams = useSearchParams();
  const ticketParam = searchParams.get("ticket");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Auto-research if ticket param is provided
  useEffect(() => {
    if (ticketParam && !initializedRef.current) {
      initializedRef.current = true;
      handleSubmit(`Research ticket ${ticketParam}`, "ticket");
    }
  }, [ticketParam]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  async function handleSubmit(query: string, mode: SearchMode) {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Build conversation history for the API
      const apiMessages = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();

      if (data.error) {
        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.requiresSetup
            ? "API key not configured. Please add ANTHROPIC_API_KEY to your .env.local file to enable AI Research."
            : `Error: ${data.error}`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
        return;
      }

      // Extract text content from Claude response
      const textContent = data.content
        ?.filter((c: { type: string }) => c.type === "text")
        ?.map((c: { text: string }) => c.text)
        ?.join("\n") || "No response received.";

      // Try to parse as structured report
      let report: ResearchReport | undefined;
      try {
        const jsonMatch = textContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.summary && parsed.status_analysis) {
            report = parsed;
          }
        }
      } catch {
        // Not JSON, use as plain text
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: textContent,
        report,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Failed to connect to the AI Research service. Please check your configuration.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div
        className="flex items-center gap-3 px-5 py-3 shrink-0"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>
          AI Research
        </h1>
        <span
          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full ai-pulse uppercase tracking-wider"
          style={{
            background: "rgba(168, 85, 247, 0.2)",
            color: "var(--accent-purple)",
          }}
        >
          Claude
        </span>
        <span className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
          Intelligent JIRA research powered by Claude
        </span>
      </div>

      {/* Conversation area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5">
        <div className="max-w-3xl mx-auto">
          <ConversationHistory messages={messages} isLoading={isLoading} />
        </div>
      </div>

      {/* Input area */}
      <div
        className="px-5 py-4 shrink-0"
        style={{ borderTop: "1px solid var(--border-default)" }}
      >
        <div className="max-w-3xl mx-auto">
          <ResearchInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
