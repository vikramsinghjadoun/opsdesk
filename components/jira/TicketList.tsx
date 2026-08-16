"use client";

import { JiraTicket, JiraFilter } from "@/types/jira";
import { TicketCard } from "./TicketCard";

const filters: { key: JiraFilter; label: string }[] = [
  { key: "all", label: "All status" },
  { key: "todo", label: "To do" },
  { key: "inprogress", label: "In progress" },
  { key: "done", label: "Done" },
  { key: "high", label: "High priority" },
];

// Filtered by Jira's status category rather than status name — this site has
// ~28 distinct status names across its projects.
function filterTickets(tickets: JiraTicket[], filter: JiraFilter): JiraTicket[] {
  switch (filter) {
    case "todo":
      return tickets.filter((t) => t.statusCategory === "new");
    case "inprogress":
      return tickets.filter((t) => t.statusCategory === "indeterminate");
    case "done":
      return tickets.filter((t) => t.statusCategory === "done");
    case "high":
      return tickets.filter((t) => t.priority === "High" || t.priority === "Highest");
    default:
      return tickets;
  }
}

export function TicketList({
  tickets,
  activeTicketId,
  activeFilter,
  onSelectTicket,
  onFilterChange,
}: {
  tickets: JiraTicket[];
  activeTicketId: string | null;
  activeFilter: JiraFilter;
  onSelectTicket: (ticket: JiraTicket) => void;
  onFilterChange: (filter: JiraFilter) => void;
}) {
  const filtered = filterTickets(tickets, activeFilter);

  return (
    <div className="flex flex-col h-full">
      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5 px-3 py-3" style={{ borderBottom: "1px solid var(--border-default)" }}>
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150"
            style={{
              background: activeFilter === f.key ? "var(--accent-blue)" : "var(--bg-input)",
              color: activeFilter === f.key ? "#ffffff" : "var(--text-secondary)",
              border: `1px solid ${activeFilter === f.key ? "var(--accent-blue)" : "var(--border-default)"}`,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Ticket list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-[13px]" style={{ color: "var(--text-muted)" }}>
            No tickets match this filter
          </div>
        ) : (
          filtered.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              isActive={activeTicketId === ticket.id}
              onClick={() => onSelectTicket(ticket)}
            />
          ))
        )}
      </div>
    </div>
  );
}
