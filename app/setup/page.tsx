"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface ConnectorStatus {
  name: string;
  envVar: string;
  status: "connected" | "missing" | "checking";
  description: string;
}

export default function SetupPage() {
  const [connectors, setConnectors] = useState<ConnectorStatus[]>([
    { name: "Anthropic (AI Research)", envVar: "ANTHROPIC_API_KEY", status: "checking", description: "Required for AI Research panel. Get a key from console.anthropic.com/api-keys" },
    { name: "Azure DevOps", envVar: "AZURE_DEVOPS_PAT", status: "checking", description: "Required for Pull Requests panel. Create a PAT in Azure DevOps > User Settings" },
    { name: "Azure DevOps Org", envVar: "AZURE_DEVOPS_ORG", status: "checking", description: "Your organization name from dev.azure.com URL" },
    { name: "Azure DevOps Project", envVar: "AZURE_DEVOPS_PROJECT", status: "checking", description: "Your project name in Azure DevOps" },
  ]);

  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/setup-check");
        const data = await res.json();
        setConnectors((prev) =>
          prev.map((c) => ({
            ...c,
            status: data[c.envVar] ? "connected" : "missing",
          }))
        );
      } catch {
        setConnectors((prev) =>
          prev.map((c) => ({ ...c, status: "missing" }))
        );
      }
    }
    checkStatus();
  }, []);

  const connected = connectors.filter((c) => c.status === "connected").length;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-[20px] font-bold mb-1" style={{ color: "var(--text-primary)" }}>
        Setup & Configuration
      </h1>
      <p className="text-[13px] mb-6" style={{ color: "var(--text-secondary)" }}>
        {connected} of {connectors.length} environment variables configured
      </p>

      <div className="flex flex-col gap-3">
        {connectors.map((connector) => (
          <div
            key={connector.envVar}
            className="rounded-xl p-4"
            style={{
              background: "var(--bg-card)",
              border: `1px solid ${connector.status === "connected" ? "#10b98140" : "var(--border-default)"}`,
            }}
          >
            <div className="flex items-center gap-3 mb-1">
              {connector.status === "checking" ? (
                <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--text-muted)" }} />
              ) : connector.status === "connected" ? (
                <CheckCircle2 className="w-4 h-4" style={{ color: "#34d399" }} />
              ) : (
                <XCircle className="w-4 h-4" style={{ color: "#f87171" }} />
              )}
              <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                {connector.name}
              </h3>
              <span
                className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded"
                style={{ background: "var(--bg-input)", color: "var(--text-muted)" }}
              >
                {connector.envVar}
              </span>
            </div>
            <p className="text-[12px] ml-7" style={{ color: "var(--text-secondary)" }}>
              {connector.description}
            </p>
          </div>
        ))}
      </div>

      {/* MCP connectors info */}
      <div className="mt-8">
        <h2 className="text-[16px] font-bold mb-3" style={{ color: "var(--text-primary)" }}>
          MCP Connectors (No setup needed)
        </h2>
        <p className="text-[13px] mb-4" style={{ color: "var(--text-secondary)" }}>
          These connectors use MCP servers through the Claude API and authenticate via Claude.ai OAuth.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: "JIRA", server: "mcp.atlassian.com" },
            { name: "Slack", server: "mcp.slack.com" },
            { name: "Outlook", server: "microsoft365.mcp.claude.com" },
            { name: "Teams", server: "microsoft365.mcp.claude.com" },
          ].map((c) => (
            <div
              key={c.name}
              className="rounded-lg p-3"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border-default)" }}
            >
              <span className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
                {c.name}
              </span>
              <p className="text-[11px] font-mono mt-0.5" style={{ color: "var(--text-muted)" }}>
                {c.server}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
