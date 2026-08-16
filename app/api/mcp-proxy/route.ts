import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { service, action, params } = await req.json();

    const MCP_SERVERS: Record<string, string> = {
      jira: "https://mcp.atlassian.com/v1/mcp",
      slack: "https://mcp.slack.com/mcp",
      outlook: "https://microsoft365.mcp.claude.com/mcp",
      teams: "https://microsoft365.mcp.claude.com/mcp",
    };

    const serverUrl = MCP_SERVERS[service];
    if (!serverUrl) {
      return NextResponse.json({ error: "Unknown MCP service" }, { status: 400 });
    }

    // MCP calls go through Claude API with mcp_servers config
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
        system: `You are a data proxy. Execute the requested action and return ONLY raw JSON data. No explanation, no markdown, just valid JSON. Action: ${action}`,
        messages: [
          {
            role: "user",
            content: JSON.stringify({ action, params }),
          },
        ],
        mcp_servers: [
          {
            type: "url",
            url: serverUrl,
            name: `${service}-mcp`,
          },
        ],
      }),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("MCP proxy error:", error);
    return NextResponse.json(
      { error: "MCP proxy request failed" },
      { status: 500 }
    );
  }
}
