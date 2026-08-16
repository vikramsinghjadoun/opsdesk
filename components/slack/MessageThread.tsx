"use client";

import { SlackMessage } from "@/types/slack";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Send, Smile } from "lucide-react";
import { useState } from "react";

export function MessageThread({
  channelName,
  messages,
}: {
  channelName: string;
  messages: SlackMessage[];
}) {
  const [input, setInput] = useState("");

  return (
    <div className="flex flex-col h-full">
      {/* Channel header */}
      <div className="px-4 py-2.5 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          # {channelName}
        </h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="flex flex-col gap-3">
          {messages.map((msg) => (
            <div key={msg.id} className="flex gap-3 group">
              <UserAvatar initials={msg.author.initials} color={msg.author.avatarColor} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                    {msg.author.name}
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {msg.timestamp}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {msg.content}
                </p>
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="flex gap-1.5 mt-1">
                    {msg.reactions.map((r, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px]"
                        style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)" }}
                      >
                        {r.emoji} <span style={{ color: "var(--text-secondary)" }}>{r.count}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compose */}
      <div className="px-4 py-3 shrink-0" style={{ borderTop: "1px solid var(--border-default)" }}>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg"
          style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)" }}
        >
          <button className="shrink-0" style={{ color: "var(--text-muted)" }}>
            <Smile className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message #${channelName}`}
            className="flex-1 bg-transparent text-[13px] outline-none"
            style={{ color: "var(--text-primary)" }}
          />
          <button
            disabled={!input.trim()}
            className="shrink-0 disabled:opacity-30"
            style={{ color: "var(--accent-blue)" }}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
