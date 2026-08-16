import { NextRequest, NextResponse } from "next/server";
import { JiraApiError, getCreateMeta, isJiraConfigured } from "@/lib/jira";

/** GET /api/jira/meta?project=WLGN — issue types available when creating in a project */
export async function GET(req: NextRequest) {
  const projectKey = req.nextUrl.searchParams.get("project");

  if (!projectKey) return NextResponse.json({ error: "project is required" }, { status: 400 });
  if (!isJiraConfigured()) {
    return NextResponse.json({ issueTypes: [{ id: "mock", name: "Task" }] });
  }

  try {
    return NextResponse.json({ issueTypes: await getCreateMeta(projectKey) });
  } catch (error) {
    const status = error instanceof JiraApiError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed", issueTypes: [] },
      { status: status || 500 }
    );
  }
}
