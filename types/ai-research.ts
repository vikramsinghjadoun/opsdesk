export interface ResearchReport {
  summary: string;
  status_analysis: string;
  linked_tickets: { id: string; summary: string; status: string }[];
  stakeholders: { name: string; role: string; last_action: string }[];
  key_insights: string[];
  risk_flags: string[];
  suggested_actions: string[];
  timeline: { created: string; last_updated: string; due_date: string };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  report?: ResearchReport;
  timestamp: Date;
}

export type SearchMode = "ticket" | "semantic" | "question";
