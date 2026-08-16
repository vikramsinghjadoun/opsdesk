"use client";

import Link from "next/link";
import { Ticket, GitBranch, MessageSquare, Mail, Video, Sparkles } from "lucide-react";

const cards = [
  { title: "JIRA", subtitle: "Open tickets assigned to you", count: "12", color: "var(--accent-blue)", href: "/jira", icon: Ticket },
  { title: "Pull Requests", subtitle: "Open PRs needing review", count: "5", color: "var(--accent-purple)", href: "/azure", icon: GitBranch },
  { title: "Slack", subtitle: "Unread messages", count: "8", color: "#611f69", href: "/slack", icon: MessageSquare },
  { title: "Outlook", subtitle: "Unread emails", count: "24", color: "#0078d4", href: "/outlook", icon: Mail },
  { title: "Teams", subtitle: "Meetings today", count: "4", color: "#5059c9", href: "/teams", icon: Video },
  { title: "AI Research", subtitle: "Powered by Claude", count: "AI", color: "var(--accent-purple)", href: "/ai-research", icon: Sparkles },
];

export default function Home() {
  return (
    <div>
      <h1 className="text-[20px] font-bold mb-1" style={{ color: "var(--text-primary)" }}>
        Good afternoon, Arjun
      </h1>
      <p className="text-[13px] mb-6" style={{ color: "var(--text-secondary)" }}>
        Here&apos;s your workspace overview
      </p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="rounded-xl p-5 transition-all duration-150 cursor-pointer group"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-default)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--border-hover)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-default)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4" style={{ color: card.color }} />
                  <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                    {card.title}
                  </h3>
                </div>
                <span
                  className="text-[24px] font-bold font-mono"
                  style={{ color: card.color }}
                >
                  {card.count}
                </span>
              </div>
              <p className="text-[12px]" style={{ color: "var(--text-secondary)" }}>
                {card.subtitle}
              </p>
              <p className="text-[10px] mt-2" style={{ color: "var(--text-muted)" }}>
                Last synced: just now
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
