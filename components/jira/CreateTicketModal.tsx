"use client";

import { useState } from "react";
import useSWR from "swr";
import { X, Loader2 } from "lucide-react";
import { JiraProject } from "@/types/jira";

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: JiraProject[];
  defaultProjectKey?: string;
  isMock: boolean;
  onCreated: (key: string) => void;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const fieldStyle = {
  background: "var(--bg-input)",
  border: "1px solid var(--border-default)",
  color: "var(--text-primary)",
};

export function CreateTicketModal({
  isOpen,
  onClose,
  projects,
  defaultProjectKey,
  isMock,
  onCreated,
}: CreateTicketModalProps) {
  const [projectKey, setProjectKey] = useState(defaultProjectKey ?? projects[0]?.key ?? "");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [issueType, setIssueType] = useState("");
  const [assignToMe, setAssignToMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProject = projectKey || defaultProjectKey || projects[0]?.key || "";

  // Issue types are per-project — a scheme that has "Story" in one project may
  // only offer "Task" in another, so the create call would 400 on a fixed list.
  const { data: meta } = useSWR<{ issueTypes: { id: string; name: string }[] }>(
    isOpen && activeProject && !isMock ? `/api/jira/meta?project=${activeProject}` : null,
    fetcher
  );
  const issueTypes = meta?.issueTypes ?? [];
  const selectedType = issueType || issueTypes[0]?.name || "";

  if (!isOpen) return null;

  async function submit() {
    if (!summary.trim() || !activeProject || !selectedType) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/jira", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectKey: activeProject,
          summary,
          description,
          issueType: selectedType,
          priority,
          assignToMe,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Create failed");

      setSummary("");
      setDescription("");
      onCreated(body.key);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        className="relative w-full max-w-lg rounded-xl p-6 shadow-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>
            Create Issue
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md flex items-center justify-center transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                className="text-[11px] font-medium uppercase tracking-wider mb-1 block"
                style={{ color: "var(--text-muted)" }}
              >
                Project
              </label>
              <select
                value={activeProject}
                onChange={(e) => {
                  setProjectKey(e.target.value);
                  setIssueType("");
                }}
                className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                style={fieldStyle}
              >
                {projects.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.key}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="text-[11px] font-medium uppercase tracking-wider mb-1 block"
                style={{ color: "var(--text-muted)" }}
              >
                Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setIssueType(e.target.value)}
                disabled={issueTypes.length === 0}
                className="w-full px-3 py-2 rounded-lg text-[13px] outline-none disabled:opacity-50"
                style={fieldStyle}
              >
                {issueTypes.length === 0 && <option>Loading…</option>}
                {issueTypes.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="text-[11px] font-medium uppercase tracking-wider mb-1 block"
                style={{ color: "var(--text-muted)" }}
              >
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                style={fieldStyle}
              >
                {["Highest", "High", "Medium", "Low", "Lowest"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              className="text-[11px] font-medium uppercase tracking-wider mb-1 block"
              style={{ color: "var(--text-muted)" }}
            >
              Summary
            </label>
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief description of the issue"
              className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
              style={fieldStyle}
            />
          </div>

          <div>
            <label
              className="text-[11px] font-medium uppercase tracking-wider mb-1 block"
              style={{ color: "var(--text-muted)" }}
            >
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description..."
              rows={4}
              className="w-full px-3 py-2 rounded-lg text-[13px] outline-none resize-none"
              style={fieldStyle}
            />
          </div>

          <label
            className="flex items-center gap-2 text-[12px] cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            <input
              type="checkbox"
              checked={assignToMe}
              onChange={(e) => setAssignToMe(e.target.checked)}
            />
            Assign to me
          </label>

          {(error || isMock) && (
            <p className="text-[12px]" style={{ color: "var(--priority-high)" }}>
              {error ?? "JIRA is not connected — creating is disabled."}
            </p>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] font-medium transition-colors"
              style={{ color: "var(--text-secondary)" }}
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={!summary.trim() || !selectedType || submitting || isMock}
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-white transition-colors disabled:opacity-40 flex items-center gap-2"
              style={{ background: "var(--accent-blue)" }}
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
