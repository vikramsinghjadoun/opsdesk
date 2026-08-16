"use client";

import { useState } from "react";
import { useAzurePRs } from "@/hooks/useAzurePRs";
import { PRList } from "@/components/azure/PRList";
import { PRDetail } from "@/components/azure/PRDetail";
import { AzurePR, AzurePRTab } from "@/types/azure";

const tabs: { key: AzurePRTab; label: string }[] = [
  { key: "mine", label: "My PRs" },
  { key: "assigned", label: "Assigned to me" },
  { key: "all", label: "All active" },
];

export default function AzurePage() {
  const { prs, isMock, me } = useAzurePRs();
  const [activeTab, setActiveTab] = useState<AzurePRTab>("all");
  const [selectedPR, setSelectedPR] = useState<AzurePR | null>(null);

  // Live data matches on identity; demo data has no real identities, so fall
  // back to the mock author's initials.
  const isMe = (identity: { uniqueName?: string; initials: string }) =>
    me ? identity.uniqueName?.toLowerCase() === me.toLowerCase() : identity.initials === "AR";

  const filteredPRs = prs.filter((pr) => {
    if (activeTab === "mine") return isMe(pr.createdBy);
    if (activeTab === "assigned") return pr.reviewers.some(isMe);
    return true;
  });

  return (
    <div className="h-full flex flex-col -m-6">
      {/* Panel header */}
      <div
        className="flex items-center justify-between px-5 py-3 shrink-0"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-3">
          <h1 className="text-[16px] font-bold" style={{ color: "var(--text-primary)" }}>
            Pull Requests
          </h1>
          {isMock && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "#f59e0b22", color: "#f59e0b" }}>
              Demo data
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-5 py-2 shrink-0" style={{ borderBottom: "1px solid var(--border-default)" }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150"
            style={{
              background: activeTab === tab.key ? "var(--accent-blue)" : "transparent",
              color: activeTab === tab.key ? "#ffffff" : "var(--text-secondary)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PR table */}
      <div className="flex-1 overflow-auto">
        <PRList prs={filteredPRs} onSelectPR={setSelectedPR} />
      </div>

      {/* PR detail slide-out */}
      {selectedPR && (
        <>
          <div className="fixed inset-0 bg-black/40 z-30" onClick={() => setSelectedPR(null)} />
          <PRDetail pr={selectedPR} onClose={() => setSelectedPR(null)} />
        </>
      )}
    </div>
  );
}
