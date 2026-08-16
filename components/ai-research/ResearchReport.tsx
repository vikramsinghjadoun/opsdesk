"use client";

import { ResearchReport as Report } from "@/types/ai-research";
import {
  FileText,
  Activity,
  Link2,
  Users,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from "lucide-react";

function Section({
  icon: Icon,
  title,
  iconColor,
  children,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  iconColor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color: iconColor }} />
        <h4 className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
          {title}
        </h4>
      </div>
      {children}
    </div>
  );
}

export function ResearchReportCard({ report }: { report: Report }) {
  return (
    <div
      className="rounded-xl p-5"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-default)",
      }}
    >
      {/* Summary */}
      <Section icon={FileText} title="Ticket Summary" iconColor="var(--accent-blue)">
        <p className="text-[14px] leading-relaxed" style={{ color: "var(--text-primary)" }}>
          {report.summary}
        </p>
      </Section>

      {/* Status Analysis */}
      <Section icon={Activity} title="Current Status Analysis" iconColor="var(--status-inprogress-text)">
        <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {report.status_analysis}
        </p>
      </Section>

      {/* Linked Tickets */}
      {report.linked_tickets.length > 0 && (
        <Section icon={Link2} title="Related Tickets" iconColor="var(--accent-blue)">
          <div className="flex flex-col gap-1.5">
            {report.linked_tickets.map((t) => (
              <div key={t.id} className="flex items-center gap-2 text-[13px]">
                <span className="font-mono font-semibold" style={{ color: "var(--text-jira-id)" }}>
                  {t.id}
                </span>
                <span style={{ color: "var(--text-secondary)" }}>{t.summary}</span>
                <span
                  className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-medium"
                  style={{
                    background: "var(--status-inprogress-bg)",
                    color: "var(--status-inprogress-text)",
                  }}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Stakeholders */}
      {report.stakeholders.length > 0 && (
        <Section icon={Users} title="Stakeholders" iconColor="var(--accent-purple)">
          <div className="flex flex-col gap-1.5">
            {report.stakeholders.map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-[13px]">
                <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                  {s.name}
                </span>
                <span style={{ color: "var(--text-muted)" }}>&middot;</span>
                <span style={{ color: "var(--text-secondary)" }}>{s.role}</span>
                <span className="ml-auto text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {s.last_action}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Key Insights */}
      {report.key_insights.length > 0 && (
        <Section icon={MessageSquare} title="Key Insights" iconColor="#34d399">
          <ul className="flex flex-col gap-1.5">
            {report.key_insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                <span className="shrink-0 mt-0.5" style={{ color: "#34d399" }}>&#8226;</span>
                {insight}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Risk Flags */}
      {report.risk_flags.length > 0 && (
        <Section icon={AlertTriangle} title="Risk Flags" iconColor="var(--status-blocked-text)">
          <ul className="flex flex-col gap-1.5">
            {report.risk_flags.map((flag, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px]" style={{ color: "var(--status-blocked-text)" }}>
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {flag}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Suggested Actions */}
      {report.suggested_actions.length > 0 && (
        <Section icon={CheckCircle2} title="Suggested Next Actions" iconColor="var(--accent-blue)">
          <ul className="flex flex-col gap-1.5">
            {report.suggested_actions.map((action, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "var(--accent-blue)" }} />
                {action}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Timeline */}
      {report.timeline && (
        <Section icon={Clock} title="Timeline" iconColor="var(--text-muted)">
          <div className="flex gap-6 text-[12px]">
            <div>
              <span style={{ color: "var(--text-muted)" }}>Created: </span>
              <span style={{ color: "var(--text-secondary)" }}>{report.timeline.created}</span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)" }}>Updated: </span>
              <span style={{ color: "var(--text-secondary)" }}>{report.timeline.last_updated}</span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)" }}>Due: </span>
              <span style={{ color: "var(--text-secondary)" }}>{report.timeline.due_date}</span>
            </div>
          </div>
        </Section>
      )}
    </div>
  );
}
