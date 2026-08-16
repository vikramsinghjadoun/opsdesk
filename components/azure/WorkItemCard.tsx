"use client";

import { AzureWorkItem } from "@/types/azure";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Bug, BookOpen, CheckSquare, Layers } from "lucide-react";

const typeStyles: Record<string, { icon: typeof Bug; color: string }> = {
  Bug: { icon: Bug, color: "#f87171" },
  "User Story": { icon: BookOpen, color: "#3b82f6" },
  Task: { icon: CheckSquare, color: "#34d399" },
  Feature: { icon: Layers, color: "#a855f7" },
  Epic: { icon: Layers, color: "#f59e0b" },
};

const priorityColors = ["#f87171", "#f87171", "#f59e0b", "#3b82f6", "#64748b"];

export function WorkItemCard({
  item,
  onSelect,
}: {
  item: AzureWorkItem;
  onSelect: (item: AzureWorkItem) => void;
}) {
  const meta = typeStyles[item.type] ?? { icon: CheckSquare, color: "var(--text-muted)" };
  const Icon = meta.icon;

  return (
    <button
      onClick={() => onSelect(item)}
      className="w-full text-left rounded-lg p-3 transition-colors"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent-blue)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-default)")}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: meta.color }} />
        <span className="text-[11px] font-mono font-semibold" style={{ color: "var(--accent-blue)" }}>
          #{item.id}
        </span>
        {item.priority !== null && (
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded"
            style={{
              background: `${priorityColors[item.priority] ?? "#64748b"}22`,
              color: priorityColors[item.priority] ?? "#64748b",
            }}
          >
            P{item.priority}
          </span>
        )}
        {item.storyPoints !== null && (
          <span className="ml-auto text-[10px] font-mono" style={{ color: "var(--text-muted)" }}>
            {item.storyPoints} pts
          </span>
        )}
      </div>

      <p className="text-[13px] font-medium leading-snug mb-2.5" style={{ color: "var(--text-primary)" }}>
        {item.title}
      </p>

      <div className="flex items-center gap-2">
        {item.assignedTo ? (
          <UserAvatar
            initials={item.assignedTo.initials}
            color={item.assignedTo.avatarColor}
            size="xs"
          />
        ) : (
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            Unassigned
          </span>
        )}
        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          {item.state}
        </span>
        {item.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="text-[9px] px-1.5 py-0.5 rounded"
            style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
          >
            {tag}
          </span>
        ))}
      </div>
    </button>
  );
}
