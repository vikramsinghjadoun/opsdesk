"use client";

import { useState } from "react";
import useSWR from "swr";
import { JiraTicket, JiraTransition } from "@/types/jira";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Sparkles, Calendar, User, Layers, Flag, ExternalLink, Send, Loader2 } from "lucide-react";
import Link from "next/link";

function formatDate(dateStr: string | null) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCommentTime(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  return "just now";
}

const priorityColors: Record<string, string> = {
  Highest: "var(--priority-high)",
  High: "var(--priority-high)",
  Medium: "var(--priority-medium)",
  Low: "var(--priority-low)",
  Lowest: "var(--priority-low)",
};

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function MetaCard({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg p-3"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
        <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

export function TicketDetail({
  ticket,
  isMock,
  onChanged,
}: {
  ticket: JiraTicket;
  isMock: boolean;
  onChanged: () => void;
}) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<"comment" | "transition" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Comments and available transitions only exist on the live API.
  const { data, mutate: mutateDetail } = useSWR<{
    ticket: JiraTicket;
    transitions: JiraTransition[];
  }>(isMock ? null : `/api/jira/${ticket.key}`, fetcher, { revalidateOnFocus: false });

  const detail = data?.ticket ?? ticket;
  const transitions = data?.transitions ?? [];

  async function runTransition(transitionId: string) {
    setBusy("transition");
    setActionError(null);
    try {
      const res = await fetch(`/api/jira/${ticket.key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transitionId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Transition failed");
      await Promise.all([mutateDetail(), onChanged()]);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Transition failed");
    } finally {
      setBusy(null);
    }
  }

  async function submitComment() {
    if (!comment.trim()) return;
    setBusy("comment");
    setActionError(null);
    try {
      const res = await fetch(`/api/jira/${ticket.key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: comment }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Comment failed");
      setComment("");
      await mutateDetail();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Comment failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="h-full overflow-y-auto p-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <a
          href={detail.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-mono font-semibold flex items-center gap-1"
          style={{ color: "var(--text-jira-id)" }}
        >
          {detail.key}
          <ExternalLink className="w-3 h-3" />
        </a>
        <StatusBadge status={detail.status} category={detail.statusCategory} />
        <span
          className="text-[11px] font-medium px-2 py-0.5 rounded-full"
          style={{
            background: `${priorityColors[detail.priority] ?? "var(--priority-low)"}22`,
            color: priorityColors[detail.priority] ?? "var(--priority-low)",
          }}
        >
          {detail.priority}
        </span>
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {detail.type} · {detail.project.key}
        </span>
      </div>

      {/* Title */}
      <h2 className="text-[18px] font-bold leading-snug mb-4" style={{ color: "var(--text-primary)" }}>
        {detail.summary}
      </h2>

      {/* Jira returns no transitions when the account lacks Transition Issues
          on the project — say so rather than silently hiding the control. */}
      {!isMock && data && transitions.length === 0 && (
        <p className="text-[11px] mb-4" style={{ color: "var(--text-muted)" }}>
          Read-only — your JIRA account can&apos;t transition issues in {detail.project.key}.
        </p>
      )}

      {/* Workflow transitions — the actual "manage it from here" control */}
      {transitions.length > 0 && (
        <div className="mb-4">
          <h3
            className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2"
            style={{ color: "var(--text-muted)" }}
          >
            Move to
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {transitions.map((t) => (
              <button
                key={t.id}
                onClick={() => runTransition(t.id)}
                disabled={busy !== null}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150 disabled:opacity-40"
                style={{
                  background: "var(--bg-input)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border-default)",
                }}
              >
                {busy === "transition" ? <Loader2 className="w-3 h-3 animate-spin" /> : t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {actionError && (
        <p className="text-[12px] mb-4" style={{ color: "var(--priority-high)" }}>
          {actionError}
        </p>
      )}

      {/* AI Research Button */}
      <Link
        href={`/ai-research?ticket=${detail.key}`}
        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg font-medium text-[14px] text-white mb-5 transition-all duration-150"
        style={{
          background: "linear-gradient(135deg, #7c3aed 0%, #4f8ef7 100%)",
          boxShadow: "0 0 20px rgba(124, 58, 237, 0.4)",
        }}
      >
        <Sparkles className="w-4 h-4" />
        Research with AI
      </Link>

      {/* Description */}
      <div className="mb-5">
        <h3
          className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2"
          style={{ color: "var(--text-muted)" }}
        >
          Description
        </h3>
        <p
          className="text-[14px] leading-relaxed whitespace-pre-wrap"
          style={{ color: "var(--text-secondary)" }}
        >
          {detail.description || "No description"}
        </p>
      </div>

      {/* Metadata grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <MetaCard icon={User} label="Assignee">
          {detail.assignee ? (
            <div className="flex items-center gap-2">
              <UserAvatar
                initials={detail.assignee.initials}
                color={detail.assignee.avatarColor}
                size="xs"
              />
              <span className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                {detail.assignee.name}
              </span>
            </div>
          ) : (
            <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Unassigned
            </span>
          )}
        </MetaCard>

        <MetaCard icon={Layers} label="Sprint">
          <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
            {detail.sprint || "—"}
          </span>
        </MetaCard>

        <MetaCard icon={Calendar} label="Due">
          <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
            {formatDate(detail.dueDate)}
          </span>
        </MetaCard>

        <MetaCard icon={Flag} label="Priority">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: priorityColors[detail.priority] ?? "var(--priority-low)" }}
            />
            <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
              {detail.priority}
            </span>
          </div>
        </MetaCard>
      </div>

      {detail.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {detail.labels.map((label) => (
            <span
              key={label}
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Comments */}
      <div>
        <h3
          className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-3"
          style={{ color: "var(--text-muted)" }}
        >
          Comments ({detail.comments.length})
        </h3>
        {detail.comments.length === 0 ? (
          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            No comments yet
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {detail.comments.map((c) => (
              <div
                key={c.id}
                className="flex gap-3 p-3 rounded-lg"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
              >
                <UserAvatar initials={c.author.initials} color={c.author.avatarColor} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                      {c.author.name}
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {formatCommentTime(c.created)}
                    </span>
                  </div>
                  <p
                    className="text-[13px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {c.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add comment */}
        <div
          className="mt-3 flex items-center gap-2 p-3 rounded-lg"
          style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)" }}
        >
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitComment()}
            placeholder={isMock ? "Connect JIRA to comment" : "Add a comment..."}
            disabled={isMock || busy !== null}
            className="flex-1 bg-transparent text-[13px] outline-none disabled:opacity-50"
            style={{ color: "var(--text-primary)" }}
          />
          <button
            onClick={submitComment}
            disabled={!comment.trim() || isMock || busy !== null}
            className="shrink-0 disabled:opacity-30"
            style={{ color: "var(--accent-blue)" }}
          >
            {busy === "comment" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
