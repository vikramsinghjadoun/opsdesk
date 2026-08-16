"use client";

import { useState } from "react";
import { AzurePR } from "@/types/azure";
import { PRStatusBadge, CIStatusIndicator } from "./PRStatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { X, GitBranch, ArrowRight, ExternalLink, FileText, Check, MessageSquare } from "lucide-react";

const voteStyles: Record<string, { bg: string; color: string; label: string }> = {
  approved: { bg: "#10b98122", color: "#34d399", label: "Approved" },
  waiting: { bg: "#f59e0b22", color: "#f59e0b", label: "Waiting" },
  rejected: { bg: "#ef444422", color: "#f87171", label: "Rejected" },
  none: { bg: "var(--bg-input)", color: "var(--text-muted)", label: "No vote" },
};

export function PRDetail({
  pr,
  onClose,
}: {
  pr: AzurePR;
  onClose: () => void;
}) {
  const [comment, setComment] = useState("");

  return (
    <div className="fixed inset-y-0 right-0 w-[480px] z-40 flex flex-col shadow-2xl" style={{ background: "var(--bg-surface)", borderLeft: "1px solid var(--border-default)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-mono font-semibold" style={{ color: "var(--accent-blue)" }}>
            #{pr.id}
          </span>
          <PRStatusBadge status={pr.status} />
          <CIStatusIndicator status={pr.ciStatus} />
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-md flex items-center justify-center" style={{ color: "var(--text-secondary)" }}>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        <h2 className="text-[16px] font-bold mb-3" style={{ color: "var(--text-primary)" }}>
          {pr.title}
        </h2>

        {/* Branch info */}
        <div className="flex items-center gap-2 mb-4 text-[12px] font-mono" style={{ color: "var(--text-secondary)" }}>
          <GitBranch className="w-3.5 h-3.5" />
          <span className="px-1.5 py-0.5 rounded" style={{ background: "var(--bg-input)" }}>
            {pr.sourceBranch.replace("refs/heads/", "")}
          </span>
          <ArrowRight className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
          <span className="px-1.5 py-0.5 rounded" style={{ background: "var(--bg-input)" }}>
            {pr.targetBranch}
          </span>
        </div>

        {/* Description */}
        <div className="mb-5">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
            Description
          </h3>
          <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {pr.description}
          </p>
        </div>

        {/* Author + Files */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-lg p-3" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
            <span className="text-[10px] uppercase tracking-wider block mb-1" style={{ color: "var(--text-muted)" }}>Author</span>
            <div className="flex items-center gap-2">
              <UserAvatar initials={pr.createdBy.initials} color={pr.createdBy.avatarColor} size="xs" />
              <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>{pr.createdBy.displayName}</span>
            </div>
          </div>
          <div className="rounded-lg p-3" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
            <span className="text-[10px] uppercase tracking-wider block mb-1" style={{ color: "var(--text-muted)" }}>Files Changed</span>
            <div className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" style={{ color: "var(--accent-blue)" }} />
              <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
                {pr.filesChanged === null ? "—" : `${pr.filesChanged} files`}
              </span>
            </div>
          </div>
        </div>

        {/* Reviewers */}
        <div className="mb-5">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
            Reviewers
          </h3>
          {pr.reviewers.length === 0 ? (
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>No reviewers assigned</p>
          ) : (
            <div className="flex flex-col gap-2">
              {pr.reviewers.map((r) => {
                const vote = voteStyles[r.vote] || voteStyles.none;
                return (
                  <div key={r.displayName} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}>
                    <UserAvatar initials={r.initials} color={r.avatarColor} size="sm" />
                    <span className="text-[13px] font-medium flex-1" style={{ color: "var(--text-primary)" }}>{r.displayName}</span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ background: vote.bg, color: vote.color }}>
                      {vote.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Linked Work Items */}
        {pr.workItems.length > 0 && (
          <div className="mb-5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              Linked Work Items
            </h3>
            {pr.workItems.map((wi) => (
              <div key={wi.id} className="flex items-center gap-2 text-[13px]">
                <span className="font-mono font-semibold" style={{ color: "var(--text-jira-id)" }}>{wi.id}</span>
                <span style={{ color: "var(--text-secondary)" }}>{wi.title}</span>
              </div>
            ))}
          </div>
        )}

        {/* Open in Azure */}
        <a
          href={pr.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[12px] font-medium mb-5"
          style={{ color: "var(--accent-blue)" }}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Open in Azure DevOps
        </a>
      </div>

      {/* Action bar */}
      <div className="px-5 py-3 shrink-0" style={{ borderTop: "1px solid var(--border-default)" }}>
        {/* Comment input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave a comment..."
            className="flex-1 px-3 py-2 rounded-lg text-[13px] outline-none"
            style={{ background: "var(--bg-input)", border: "1px solid var(--border-default)", color: "var(--text-primary)" }}
          />
          <button
            disabled={!comment.trim()}
            className="px-3 py-2 rounded-lg text-[12px] font-medium disabled:opacity-30"
            style={{ background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border-default)" }}
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium text-white"
            style={{ background: "#10b981" }}
          >
            <Check className="w-3.5 h-3.5" />
            Approve
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium"
            style={{ background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border-default)" }}
          >
            Request Changes
          </button>
        </div>
      </div>
    </div>
  );
}
