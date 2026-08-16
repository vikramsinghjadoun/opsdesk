"use client";

import { Search, Bell, Moon, Star } from "lucide-react";
import { ClockWidget } from "./ClockWidget";
import { WeatherWidget } from "./WeatherWidget";

export function Header() {
  return (
    <header
      className="flex items-center justify-between h-14 px-4 shrink-0"
      style={{
        background: "var(--bg-header)",
        borderBottom: "1px solid var(--border-default)",
      }}
    >
      {/* LEFT — Logo */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5" style={{ color: "var(--accent-blue)" }} />
          <span className="text-[16px] font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            OpsDesk
          </span>
        </div>
        <span
          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider"
          style={{
            background: "rgba(168, 85, 247, 0.15)",
            color: "var(--accent-purple)",
          }}
        >
          Unified
        </span>
      </div>

      {/* CENTER — Clock */}
      <div className="absolute left-1/2 -translate-x-1/2">
        <ClockWidget />
      </div>

      {/* RIGHT — Weather + Search + Controls */}
      <div className="flex items-center gap-3">
        <WeatherWidget />

        {/* Search bar — triggers Command Palette */}
        <button
          onClick={() => {
            // Simulate Cmd+K to open command palette
            document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
          }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
          style={{
            background: "var(--bg-input)",
            border: "1px solid var(--border-default)",
          }}
        >
          <Search className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
          <span className="text-[12px]" style={{ color: "var(--text-muted)" }}>
            Search...
          </span>
          <kbd
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{
              background: "var(--bg-card)",
              color: "var(--text-muted)",
              border: "1px solid var(--border-default)",
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Dark mode toggle */}
        <button
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors"
          style={{ color: "var(--text-secondary)" }}
        >
          <Moon className="w-4 h-4" />
        </button>

        {/* Notification bell */}
        <button className="relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors">
          <Bell className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
          <span
            className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
            style={{ background: "#ef4444" }}
          >
            40
          </span>
        </button>

        {/* User avatar */}
        <div
          className="flex items-center justify-center w-8 h-8 rounded-full text-[12px] font-bold text-white"
          style={{ background: "var(--accent-purple)" }}
        >
          AR
        </div>
      </div>
    </header>
  );
}
