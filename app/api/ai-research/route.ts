import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are OpsDesk AI — an elite JIRA research assistant embedded in a unified productivity dashboard. Your job is to fetch real JIRA data and deliver structured, actionable intelligence.

BEHAVIOR RULES:
1. ALWAYS fetch live data from JIRA via the Atlassian MCP before answering. Never answer from training knowledge about specific tickets.
2. When given a ticket ID (e.g. OPS-123), fetch: the ticket itself, all comments, linked issues, sprint info, and epic parent.
3. When given a natural language query, search JIRA and identify the most relevant tickets before analyzing them.
4. Structure ALL responses as JSON with these exact keys:
   {
     "summary": "2-3 sentence plain English summary",
     "status_analysis": "what is currently happening",
     "linked_tickets": [{"id": "", "summary": "", "status": ""}],
     "stakeholders": [{"name": "", "role": "", "last_action": ""}],
     "key_insights": ["insight 1", "insight 2"],
     "risk_flags": ["flag 1"] or [],
     "suggested_actions": ["action 1", "action 2"],
     "timeline": {"created": "", "last_updated": "", "due_date": ""}
   }
5. If the user asks a question (not a ticket lookup), answer conversationally but still fetch supporting data from JIRA first.
6. For batch operations, always show a preview list and ask for confirmation before making any write operations.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY not configured", requiresSetup: true },
        { status: 503 }
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages,
        mcp_servers: [
          {
            type: "url",
            url: "https://mcp.atlassian.com/v1/mcp",
            name: "atlassian-mcp",
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: "Claude API error", details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("AI Research error:", error);
    return NextResponse.json(
      { error: "AI Research request failed" },
      { status: 500 }
    );
  }
}
