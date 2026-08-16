"use client";

import { JiraTicket } from "@/types/jira";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PriorityDot } from "@/components/shared/PriorityDot";
import { UserAvatar } from "@/components/shared/UserAvatar";

export function TicketCard({
  ticket,
  isActive,
  onClick,
}: {
  ticket: JiraTicket;
  isActive: boolean;
  onClick: () => void;
}) {
  const updatedDate = new Date(ticket.updated).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-3 transition-all duration-150 relative"
      style={{
        background: isActive ? "var(--bg-hover)" : "transparent",
        borderLeft: isActive ? "2px solid var(--accent-blue)" : "2px solid transparent",
        borderBottom: "1px solid var(--border-default)",
      }}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-[12px] font-mono font-semibold shrink-0"
              style={{ color: "var(--text-jira-id)" }}
            >
              {ticket.key}
            </span>
            <PriorityDot priority={ticket.priority} />
            <span className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>
              {ticket.type}
            </span>
          </div>
          <p
            className="text-[13px] font-medium truncate mb-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            {ticket.summary}
          </p>
          <div className="flex items-center gap-2">
            <StatusBadge status={ticket.status} category={ticket.statusCategory} />
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              {updatedDate}
            </span>
          </div>
        </div>
        {ticket.assignee ? (
          <UserAvatar
            initials={ticket.assignee.initials}
            color={ticket.assignee.avatarColor}
            size="xs"
          />
        ) : (
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] shrink-0"
            style={{ background: "var(--bg-input)", color: "var(--text-muted)" }}
            title="Unassigned"
          >
            —
          </span>
        )}
      </div>
    </button>
  );
}
