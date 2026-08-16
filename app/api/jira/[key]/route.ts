import { NextRequest, NextResponse } from "next/server";
import {
  JiraApiError,
  addComment,
  getComments,
  getIssue,
  getTransitions,
  isJiraConfigured,
  transitionIssue,
} from "@/lib/jira";

function fail(error: unknown) {
  const status = error instanceof JiraApiError ? error.status : 500;
  console.error("JIRA issue error:", error);
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Request failed" },
    { status: status || 500 }
  );
}

/** GET — full issue with comments and the transitions available to this user */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/jira/[key]">) {
  const { key } = await ctx.params;

  if (!isJiraConfigured()) {
    return NextResponse.json({ error: "JIRA is not configured" }, { status: 400 });
  }

  try {
    const [ticket, comments, transitions] = await Promise.all([
      getIssue(key),
      getComments(key).catch(() => []),
      getTransitions(key).catch(() => []),
    ]);
    return NextResponse.json({ ticket: { ...ticket, comments }, transitions });
  } catch (error) {
    return fail(error);
  }
}

/** POST — add a comment */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/jira/[key]">) {
  const { key } = await ctx.params;
  const { text } = await req.json();

  if (!text?.trim()) return NextResponse.json({ error: "text is required" }, { status: 400 });

  try {
    return NextResponse.json(await addComment(key, text));
  } catch (error) {
    return fail(error);
  }
}

/** PATCH — move the issue through a workflow transition */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/jira/[key]">) {
  const { key } = await ctx.params;
  const { transitionId } = await req.json();

  if (!transitionId) {
    return NextResponse.json({ error: "transitionId is required" }, { status: 400 });
  }

  try {
    await transitionIssue(key, transitionId);
    // Return the post-transition state so the UI doesn't have to guess
    return NextResponse.json({ ticket: await getIssue(key) });
  } catch (error) {
    return fail(error);
  }
}
