"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { useJira } from "@/hooks/useJira";
import { TicketList } from "@/components/jira/TicketList";
import { TicketDetail } from "@/components/jira/TicketDetail";
import { CreateTicketModal } from "@/components/jira/CreateTicketModal";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { JiraFilter, JiraScope } from "@/types/jira";

const scopes: { key: JiraScope; label: string }[] = [
  { key: "mine", label: "Assigned to me" },
  { key: "reported", label: "Reported by me" },
  { key: "project", label: "By project" },
];

export default function JiraPage() {
  const [scope, setScope] = useState<JiraScope>("mine");
  const [projectKey, setProjectKey] = useState<string>("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<JiraFilter>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { tickets, projects, me, isMock, error, isLoading, mutate } = useJira(
    scope,
    scope === "project" ? projectKey || undefined : undefined
  );

  // Default the picker to the first configured project once they load
  useEffect(() => {
    if (!projectKey && projects.length > 0) setProjectKey(projects[0].key);
  }, [projects, projectKey]);

  // Keep a valid selection as the result set changes
  useEffect(() => {
    if (tickets.length === 0) setActiveKey(null);
    else if (!tickets.some((t) => t.key === activeKey)) setActiveKey(tickets[0].key);
  }, [tickets, activeKey]);

  const activeTicket = tickets.find((t) => t.key === activeKey) ?? null;

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div
        className="flex items-center justify-between px-5 py-3 shrink-0 gap-3"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-[16px] font-bold shrink-0" style={{ color: "var(--text-primary)" }}>
            JIRA
          </h1>
          <div className="flex gap-1">
            {scopes.map((s) => (
              <button
                key={s.key}
                onClick={() => setScope(s.key)}
                className="px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150 whitespace-nowrap"
                style={{
                  background: scope === s.key ? "#e84393" : "transparent",
                  color: scope === s.key ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {scope === "project" && (
            <select
              value={projectKey}
              onChange={(e) => setProjectKey(e.target.value)}
              className="px-2 py-1.5 rounded-md text-[12px] outline-none max-w-[220px]"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
              }}
            >
              {projects.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.key} — {p.name}
                </option>
              ))}
            </select>
          )}

          <span className="text-[12px] shrink-0" style={{ color: "var(--text-secondary)" }}>
            {tickets.length} issue{tickets.length === 1 ? "" : "s"}
          </span>
          {isMock && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0"
              style={{ background: "#f59e0b22", color: "#f59e0b" }}
            >
              Demo data
            </span>
          )}
          {me && !isMock && (
            <span className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
              {me.name}
            </span>
          )}
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-white transition-colors shrink-0"
          style={{ background: "#e84393" }}
        >
          <Plus className="w-3.5 h-3.5" />
          Create
        </button>
      </div>

      {error && (
        <div
          className="flex items-start gap-2 px-5 py-2.5 shrink-0 text-[12px]"
          style={{
            background: "#f59e0b14",
            borderBottom: "1px solid var(--border-default)",
            color: "#f59e0b",
          }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
          <span>{error.message}</span>
        </div>
      )}

      {/* Split view */}
      <div className="flex flex-1 min-h-0">
        <div
          className="flex flex-col"
          style={{ width: "40%", borderRight: "1px solid var(--border-default)" }}
        >
          {isLoading && tickets.length === 0 ? (
            <LoadingSkeleton rows={8} />
          ) : (
            <TicketList
              tickets={tickets}
              activeTicketId={activeTicket?.id ?? null}
              activeFilter={activeFilter}
              onSelectTicket={(t) => setActiveKey(t.key)}
              onFilterChange={setActiveFilter}
            />
          )}
        </div>

        <div className="flex-1 min-w-0" style={{ background: "var(--bg-surface)" }}>
          {activeTicket ? (
            <TicketDetail
              key={activeTicket.key}
              ticket={activeTicket}
              isMock={isMock}
              onChanged={() => mutate()}
            />
          ) : (
            <div
              className="flex flex-col items-center justify-center h-full gap-2 text-[14px] px-8 text-center"
              style={{ color: "var(--text-muted)" }}
            >
              {scope === "mine" ? (
                <>
                  <p>No JIRA issues are assigned to you.</p>
                  <p className="text-[12px]">
                    Switch to <strong>By project</strong> to browse a board.
                  </p>
                </>
              ) : (
                <p>Select an issue to view details</p>
              )}
            </div>
          )}
        </div>
      </div>

      <CreateTicketModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        projects={projects}
        defaultProjectKey={projectKey}
        isMock={isMock}
        onCreated={(key) => {
          mutate();
          setActiveKey(key);
        }}
      />
    </div>
  );
}
