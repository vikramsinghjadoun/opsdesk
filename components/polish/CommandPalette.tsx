"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, LayoutGrid, Ticket, GitBranch, MessageSquare, Mail, Users, Sparkles, Settings } from "lucide-react";

interface CommandItem {
  id: string;
  label: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  action?: () => void;
}

const commands: CommandItem[] = [
  { id: "overview", label: "Overview", category: "Navigation", icon: LayoutGrid, href: "/" },
  { id: "jira", label: "JIRA Tickets", category: "Navigation", icon: Ticket, href: "/jira" },
  { id: "boards", label: "Azure Boards", category: "Navigation", icon: LayoutGrid, href: "/boards" },
  { id: "azure", label: "Pull Requests", category: "Navigation", icon: GitBranch, href: "/azure" },
  { id: "slack", label: "Slack Messages", category: "Navigation", icon: MessageSquare, href: "/slack" },
  { id: "outlook", label: "Outlook Email", category: "Navigation", icon: Mail, href: "/outlook" },
  { id: "teams", label: "Teams Meetings", category: "Navigation", icon: Users, href: "/teams" },
  { id: "ai", label: "AI Research", category: "Navigation", icon: Sparkles, href: "/ai-research" },
  { id: "setup", label: "Setup & Configuration", category: "Settings", icon: Settings, href: "/setup" },
];

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const filtered = commands.filter(
    (c) =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Cmd+K to toggle
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setQuery("");
        setSelectedIndex(0);
      }

      // Navigation shortcuts Cmd+1-7
      if ((e.metaKey || e.ctrlKey) && e.key >= "1" && e.key <= "7") {
        e.preventDefault();
        const navItems = ["/", "/jira", "/boards", "/azure", "/slack", "/outlook", "/teams", "/ai-research"];
        const index = parseInt(e.key) - 1;
        if (navItems[index]) router.push(navItems[index]);
      }

      // Escape
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    },
    [isOpen, router]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (item: CommandItem) => {
    if (item.href) router.push(item.href);
    if (item.action) item.action();
    setIsOpen(false);
    setQuery("");
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      handleSelect(filtered[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  // Group by category
  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  let globalIndex = 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh]">
      <div className="absolute inset-0 bg-black/60" onClick={() => setIsOpen(false)} />
      <div
        className="relative w-full max-w-lg rounded-xl shadow-2xl overflow-hidden"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--border-default)" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "var(--text-muted)" }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search commands..."
            className="flex-1 bg-transparent text-[14px] outline-none"
            style={{ color: "var(--text-primary)" }}
          />
          <kbd
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{ background: "var(--bg-card)", color: "var(--text-muted)", border: "1px solid var(--border-default)" }}
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <div className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {category}
              </div>
              {items.map((item) => {
                const currentIndex = globalIndex++;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center gap-3 px-4 py-2 text-left transition-all duration-100"
                    style={{
                      background: selectedIndex === currentIndex ? "var(--bg-hover)" : "transparent",
                      color: selectedIndex === currentIndex ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                    onMouseEnter={() => setSelectedIndex(currentIndex)}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[13px] font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-6 text-center text-[13px]" style={{ color: "var(--text-muted)" }}>
              No results found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
