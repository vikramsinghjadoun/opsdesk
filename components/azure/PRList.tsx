"use client";

import { AzurePR } from "@/types/azure";
import { PRStatusBadge, CIStatusIndicator } from "./PRStatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { GitBranch, ArrowRight, FileText } from "lucide-react";

export function PRList({
  prs,
  onSelectPR,
}: {
  prs: AzurePR[];
  onSelectPR: (pr: AzurePR) => void;
}) {
  if (prs.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-[13px]" style={{ color: "var(--text-muted)" }}>
        No pull requests found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr style={{ borderBottom: "1px solid var(--border-default)" }}>
            {["PR", "Title", "Repo", "Branch", "Author", "Reviewers", "CI", "Status"].map((h) => (
              <th
                key={h}
                className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {prs.map((pr) => (
            <tr
              key={pr.id}
              onClick={() => onSelectPR(pr)}
              className="cursor-pointer transition-colors"
              style={{ borderBottom: "1px solid var(--border-default)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <td className="px-3 py-3">
                <span className="text-[12px] font-mono font-semibold" style={{ color: "var(--accent-blue)" }}>
                  #{pr.id}
                </span>
              </td>
              <td className="px-3 py-3 max-w-xs">
                <p className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {pr.title}
                </p>
              </td>
              <td className="px-3 py-3">
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded" style={{ background: "var(--bg-input)", color: "var(--text-secondary)" }}>
                  {pr.repository}
                </span>
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-1 text-[11px] font-mono" style={{ color: "var(--text-secondary)" }}>
                  <GitBranch className="w-3 h-3" />
                  <span className="truncate max-w-[100px]">{pr.sourceBranch.replace("refs/heads/", "")}</span>
                  <ArrowRight className="w-3 h-3 shrink-0" style={{ color: "var(--text-muted)" }} />
                  <span>{pr.targetBranch}</span>
                </div>
              </td>
              <td className="px-3 py-3">
                <UserAvatar initials={pr.createdBy.initials} color={pr.createdBy.avatarColor} size="xs" />
              </td>
              <td className="px-3 py-3">
                <div className="flex -space-x-1.5">
                  {pr.reviewers.slice(0, 3).map((r) => (
                    <UserAvatar key={r.displayName} initials={r.initials} color={r.avatarColor} size="xs" />
                  ))}
                  {pr.reviewers.length === 0 && (
                    <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>—</span>
                  )}
                </div>
              </td>
              <td className="px-3 py-3">
                <CIStatusIndicator status={pr.ciStatus} />
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  <PRStatusBadge status={pr.status} />
                  <span className="flex items-center gap-0.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                    <FileText className="w-3 h-3" />
                    {pr.filesChanged ?? "—"}
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
