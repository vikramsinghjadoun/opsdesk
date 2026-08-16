"use client";

import { useState } from "react";
import { useAzureBoards } from "@/hooks/useAzureBoards";
import { AZURE_BOARDS } from "@/lib/azure-boards.config";
import { WorkItemBoard } from "@/components/azure/WorkItemBoard";
import { WorkItemDetail } from "@/components/azure/WorkItemDetail";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { AzureBoardScope, AzureWorkItem } from "@/types/azure";
import { AlertTriangle } from "lucide-react";

const scopes: { key: AzureBoardScope; label: string }[] = [
  { key: "mine", label: "My tasks" },
  { key: "all", label: "Whole board" },
];

export default function BoardsPage() {
  const [boardId, setBoardId] = useState(AZURE_BOARDS[0]?.id ?? "");
  const [scope, setScope] = useState<AzureBoardScope>("mine");
  const [includeClosed, setIncludeClosed] = useState(false);
  const [selected, setSelected] = useState<AzureWorkItem | null>(null);

  const { boards, columns, workItems, isMock, error, isLoading, mutate } = useAzureBoards(
    boardId,
    scope,
    includeClosed
  );

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header — board switcher */}
      <div
        className="flex items-center justify-between px-5 py-3 shrink-0"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-3">
          <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>
            Boards
          </h1>
          <div className="flex gap-1">
            {boards.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setBoardId(b.id);
                  setSelected(null);
                }}
                className="px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150"
                style={{
                  background: boardId === b.id ? (b.accent ?? "var(--accent-blue)") : "transparent",
                  color: boardId === b.id ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                {b.name}
              </button>
            ))}
          </div>
          {isMock && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: "#f59e0b22", color: "#f59e0b" }}
            >
              Demo data
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {scopes.map((s) => (
            <button
              key={s.key}
              onClick={() => setScope(s.key)}
              className="px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150"
              style={{
                background: scope === s.key ? "var(--bg-hover)" : "transparent",
                color: scope === s.key ? "var(--text-primary)" : "var(--text-secondary)",
                border: "1px solid var(--border-default)",
              }}
            >
              {s.label}
            </button>
          ))}
          <label
            className="flex items-center gap-1.5 text-[11px] cursor-pointer"
            style={{ color: "var(--text-secondary)" }}
          >
            <input
              type="checkbox"
              checked={includeClosed}
              onChange={(e) => setIncludeClosed(e.target.checked)}
            />
            Show closed
          </label>
        </div>
      </div>

      {/* Connection problem banner */}
      {error && (
        <div
          className="flex items-start gap-2 px-5 py-2.5 shrink-0 text-[12px]"
          style={{ background: "#f59e0b14", borderBottom: "1px solid var(--border-default)", color: "#f59e0b" }}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
          <span>
            {error.message}
            {error.missingScope && (
              <>
                {" "}
                Check{" "}
                <a href="/api/azure-boards/discover" target="_blank" rel="noopener noreferrer" className="underline">
                  /api/azure-boards/discover
                </a>{" "}
                to verify the PAT and board names.
              </>
            )}
          </span>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {isLoading && workItems.length === 0 ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <WorkItemBoard items={workItems} columns={columns} onSelect={setSelected} />
        )}
      </div>

      {selected && (
        <>
          <div className="fixed inset-0 bg-black/40 z-30" onClick={() => setSelected(null)} />
          <WorkItemDetail
            item={selected}
            isMock={isMock}
            onClose={() => setSelected(null)}
            onChanged={() => mutate()}
          />
        </>
      )}
    </div>
  );
}
