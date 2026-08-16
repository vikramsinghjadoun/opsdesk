import { NextRequest, NextResponse } from "next/server";
import {
  JiraApiError,
  buildJql,
  createIssue,
  getConfiguredProjects,
  getCurrentUser,
  isJiraConfigured,
  listProjects,
  searchIssues,
} from "@/lib/jira";
import { mockTickets } from "@/lib/mock-jira";
import { JiraError, JiraProject, JiraResponse, JiraScope } from "@/types/jira";

function mockResponse(jql: string, error?: JiraError) {
  return NextResponse.json<JiraResponse>({
    tickets: mockTickets,
    projects: [{ id: "mock", key: "OPS", name: "OpsDesk Demo" }],
    me: null,
    jql,
    mock: true,
    error,
  });
}

/** Configured keys first, in the order given, then everything else */
function orderProjects(all: JiraProject[]): JiraProject[] {
  const configured = getConfiguredProjects();
  if (configured.length === 0) return all;

  const rank = new Map(configured.map((key, i) => [key, i]));
  return [...all].sort((a, b) => {
    const ra = rank.get(a.key) ?? Number.MAX_SAFE_INTEGER;
    const rb = rank.get(b.key) ?? Number.MAX_SAFE_INTEGER;
    return ra === rb ? a.key.localeCompare(b.key) : ra - rb;
  });
}

/** GET /api/jira?scope=mine|reported|project&project=WLGN */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const scope = (params.get("scope") ?? "mine") as JiraScope;
  const projectKey = params.get("project") ?? undefined;
  const jql = params.get("jql") || buildJql(scope, projectKey);

  if (!isJiraConfigured()) {
    return mockResponse(jql, {
      status: 0,
      authFailed: true,
      message: "Set JIRA_BASE_URL, JIRA_EMAIL and JIRA_API_TOKEN in .env.local.",
    });
  }

  try {
    const [tickets, projects, me] = await Promise.all([
      searchIssues(jql),
      listProjects().catch(() => [] as JiraProject[]),
      getCurrentUser().catch(() => null),
    ]);

    return NextResponse.json<JiraResponse>({
      tickets,
      projects: orderProjects(projects),
      me: me && { accountId: me.accountId, name: me.name },
      jql,
    });
  } catch (error) {
    const status = error instanceof JiraApiError ? error.status : 500;
    console.error("JIRA error:", error);

    return mockResponse(jql, {
      status,
      authFailed: status === 401 || status === 403,
      message:
        status === 401 || status === 403
          ? "JIRA rejected the credentials. Check JIRA_EMAIL matches the account the API token was created on."
          : error instanceof Error
            ? error.message
            : "JIRA request failed.",
    });
  }
}

/** POST /api/jira — create an issue */
export async function POST(req: NextRequest) {
  if (!isJiraConfigured()) {
    return NextResponse.json({ error: "JIRA is not configured" }, { status: 400 });
  }

  const body = await req.json();
  if (!body.projectKey || !body.summary?.trim() || !body.issueType) {
    return NextResponse.json(
      { error: "projectKey, summary and issueType are required" },
      { status: 400 }
    );
  }

  try {
    const created = await createIssue(body);
    return NextResponse.json(created);
  } catch (error) {
    const status = error instanceof JiraApiError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      { status }
    );
  }
}
