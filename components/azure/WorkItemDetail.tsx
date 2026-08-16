"use client";

import { useState } from "react";
import useSWR from "swr";
import { AzureWorkItem } from "@/types/azure";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { X, ExternalLink, Tag, Calendar, GitBranch, Send } from "lucide-react";

interface WorkItemComment {
  id: number;
  text: string;
  createdDate: string;
  author: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

/** Azure returns HTML for description/AC fields — strip it for the summary view */
function toPlainText(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<li>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg p-3" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
      <span className="text-[10px] uppercase tracking-wider block mb-1" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      <span className="text-[12px] font-medium break-words" style={{ color: "var(--text-primary)" }}>
        {value || "—"}
      </span>
    </div>
  );
}

export function WorkItemDetail({
  item,
  isMock,
  onClose,
  onChanged,
}: {
  item: AzureWorkItem;
  isMock: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  // Live detail adds relations + discussion; skipped entirely on demo data.
  const { data } = useSWR<{ workItem: AzureWorkItem; comments: WorkItemComment[] }>(
    isMock ? null : `/api/azure-boards/work-item/${item.id}?board=${item.boardId}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  const detail = data?.workItem ?? item;
  const comments = data?.comments ?? [];

  async function submitComment() {
    if (!comment.trim() || isMock) return;
    setSending(true);
    try {
      await fetch(`/api/azure-boards/work-item/${item.id}?board=${item.boardId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: comment }),
      });
      setComment("");
      onChanged();
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className="fixed inset-y-0 right-0 w-[480px] z-40 flex flex-col shadow-2xl"
      style={{ background: "var(--bg-surface)", borderLeft: "1px solid var(--border-default)" }}
    >
      <div
        className="flex items-center justify-between px-5 py-3 shrink-0"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-mono font-semibold" style={{ color: "var(--accent-blue)" }}>
            #{detail.id}
          </span>
          <span
            className="text-[10px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: "var(--bg-card)", color: "var(--text-secondary)" }}
          >
            {detail.type}
          </span>
          <span
            className="text-[10px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: "#3b82f622", color: "var(--accent-blue)" }}
          >
            {detail.state}
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-md flex items-center justify-center"
          style={{ color: "var(--text-secondary)" }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <h2 className="text-[16px] font-bold mb-4" style={{ color: "var(--text-primary)" }}>
          {detail.title}
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-lg p-3" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
            <span className="text-[10px] uppercase tracking-wider block mb-1" style={{ color: "var(--text-muted)" }}>
              Assigned To
            </span>
            {detail.assignedTo ? (
              <div className="flex items-center gap-2">
                <UserAvatar
                  initials={detail.assignedTo.initials}
                  color={detail.assignedTo.avatarColor}
                  size="xs"
                />
                <span className="text-[12px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {detail.assignedTo.displayName}
                </span>
              </div>
            ) : (
              <span className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                Unassigned
              </span>
            )}
          </div>
          <Field label="Board Column" value={detail.column} />
          <Field label="Area Path" value={detail.areaPath} />
          <Field label="Iteration" value={detail.iterationPath} />
          <Field label="Priority" value={detail.priority !== null ? `P${detail.priority}` : ""} />
          <Field
            label="Story Points"
            value={detail.storyPoints !== null ? String(detail.storyPoints) : ""}
          />
        </div>

        {detail.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap mb-5">
            <Tag className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
            {detail.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {detail.description && (
          <div className="mb-5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Description
            </h3>
            <p className="text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>
              {toPlainText(detail.description)}
            </p>
          </div>
        )}

        {detail.acceptanceCriteria && (
          <div className="mb-5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Acceptance Criteria
            </h3>
            <p className="text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>
              {toPlainText(detail.acceptanceCriteria)}
            </p>
          </div>
        )}

        {detail.parentId && (
          <div className="flex items-center gap-2 mb-5 text-[12px]" style={{ color: "var(--text-secondary)" }}>
            <GitBranch className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
            Parent
            <span className="font-mono font-semibold" style={{ color: "var(--accent-blue)" }}>
              #{detail.parentId}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 mb-5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <Calendar className="w-3 h-3" />
          Updated {detail.changedDate ? new Date(detail.changedDate).toLocaleString() : "—"}
        </div>

        {comments.length > 0 && (
          <div className="mb-5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Discussion
            </h3>
            <div className="flex flex-col gap-2">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg p-3"
                  style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold" style={{ color: "var(--text-primary)" }}>
                      {c.author}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {new Date(c.createdDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[12px] whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>
                    {toPlainText(c.text)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <a
          href={detail.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[12px] font-medium"
          style={{ color: "var(--accent-blue)" }}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Open in Azure Boards
        </a>
      </div>

      <div className="px-5 py-3 shrink-0" style={{ borderTop: "1px solid var(--border-default)" }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitComment()}
            placeholder={isMock ? "Connect Azure Boards to comment" : "Add a comment..."}
            disabled={isMock}
            className="flex-1 px-3 py-2 rounded-lg text-[13px] outline-none disabled:opacity-50"
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-default)",
              color: "var(--text-primary)",
            }}
          />
          <button
            onClick={submitComment}
            disabled={!comment.trim() || sending || isMock}
            className="px-3 py-2 rounded-lg text-[12px] font-medium disabled:opacity-30"
            style={{
              background: "var(--bg-card)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border-default)",
            }}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
