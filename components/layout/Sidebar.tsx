"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Ticket,
  GitBranch,
  KanbanSquare,
  MessageSquare,
  Mail,
  Users,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const workspaceItems = [
  { name: "Overview", href: "/", icon: LayoutGrid, badge: null },
  { name: "JIRA", href: "/jira", icon: Ticket, badge: "12" },
  { name: "Boards", href: "/boards", icon: KanbanSquare, badge: null },
  { name: "Pull Requests", href: "/azure", icon: GitBranch, badge: "5" },
  { name: "Slack", href: "/slack", icon: MessageSquare, badge: "8" },
  { name: "Outlook", href: "/outlook", icon: Mail, badge: "24" },
  { name: "Teams", href: "/teams", icon: Users, badge: "3" },
];

const connectorTags = ["JIRA", "Azure", "Slack", "M365"];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className="flex flex-col h-full shrink-0 transition-all duration-200 relative"
      style={{
        width: collapsed ? 52 : 220,
        background: "var(--bg-sidebar)",
        borderRight: "1px solid var(--border-default)",
      }}
    >
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-5 z-10 flex items-center justify-center w-6 h-6 rounded-full transition-colors"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-default)",
          color: "var(--text-secondary)",
        }}
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>

      {/* WORKSPACE section */}
      <div className="flex-1 pt-4">
        {!collapsed && (
          <div
            className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em]"
            style={{ color: "var(--text-muted)" }}
          >
            Workspace
          </div>
        )}

        <nav className="flex flex-col gap-0.5 px-2">
          {workspaceItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-2 py-2 rounded-md transition-all duration-150 group relative"
                style={{
                  background: isActive ? "var(--bg-hover)" : "transparent",
                  color: isActive ? "var(--accent-blue)" : "var(--text-secondary)",
                  borderLeft: isActive ? "2px solid var(--accent-blue)" : "2px solid transparent",
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="text-[13px] font-medium truncate">{item.name}</span>
                    {item.badge && (
                      <span
                        className="ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                        style={{
                          background: "var(--bg-card)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* INTELLIGENCE section */}
        <div className="mt-6">
          {!collapsed && (
            <div
              className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-[0.1em]"
              style={{ color: "var(--text-muted)" }}
            >
              Intelligence
            </div>
          )}
          <div className="px-2">
            <Link
              href="/ai-research"
              className="flex items-center gap-3 px-2 py-2 rounded-md transition-all duration-150"
              style={{
                background: pathname === "/ai-research" ? "var(--bg-hover)" : "transparent",
                color: pathname === "/ai-research" ? "var(--accent-purple)" : "var(--text-secondary)",
                borderLeft: pathname === "/ai-research" ? "2px solid var(--accent-purple)" : "2px solid transparent",
              }}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {!collapsed && (
                <>
                  <span className="text-[13px] font-medium">AI Research</span>
                  <span
                    className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full ai-pulse uppercase tracking-wider"
                    style={{
                      background: "rgba(168, 85, 247, 0.2)",
                      color: "var(--accent-purple)",
                    }}
                  >
                    Claude
                  </span>
                </>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Footer — connectors status */}
      <div
        className="p-3 shrink-0"
        style={{ borderTop: "1px solid var(--border-default)" }}
      >
        {!collapsed ? (
          <>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full pulse-dot" style={{ background: "#34d399" }} />
              <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                5 connectors live
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {connectorTags.map((tag) => (
                <span
                  key={tag}
                  className="text-[9px] font-medium px-1.5 py-0.5 rounded"
                  style={{
                    background: "var(--bg-card)",
                    color: "var(--text-muted)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        ) : (
          <div className="flex justify-center">
            <span className="w-2 h-2 rounded-full pulse-dot" style={{ background: "#34d399" }} />
          </div>
        )}
      </div>
    </aside>
  );
}
