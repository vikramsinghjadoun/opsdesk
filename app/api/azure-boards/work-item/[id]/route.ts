import { NextRequest, NextResponse } from "next/server";
import {
  AzureApiError,
  addWorkItemComment,
  getWorkItem,
  getWorkItemComments,
  isBoardsConfigured,
  updateWorkItemState,
} from "@/lib/azure-devops";
import { getBoardConfig } from "@/lib/azure-boards.config";

function fail(error: unknown) {
  const status = error instanceof AzureApiError ? error.status : 500;
  console.error("Azure work item error:", error);
  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Request failed" },
    { status }
  );
}

/** GET /api/azure-boards/work-item/8412?board=merchant-portal */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/azure-boards/work-item/[id]">) {
  const { id } = await ctx.params;
  const board = getBoardConfig(req.nextUrl.searchParams.get("board"));

  if (!isBoardsConfigured()) {
    return NextResponse.json({ error: "Azure DevOps not configured" }, { status: 400 });
  }

  try {
    const [workItem, comments] = await Promise.all([
      getWorkItem(board.project, Number(id), board),
      getWorkItemComments(board.project, Number(id)).catch(() => []),
    ]);
    return NextResponse.json({ workItem, comments });
  } catch (error) {
    return fail(error);
  }
}

/** PATCH — move a work item to a new state */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/azure-boards/work-item/[id]">) {
  const { id } = await ctx.params;
  const board = getBoardConfig(req.nextUrl.searchParams.get("board"));
  const { state } = await req.json();

  if (!state) return NextResponse.json({ error: "state is required" }, { status: 400 });

  try {
    return NextResponse.json(await updateWorkItemState(board.project, Number(id), state));
  } catch (error) {
    return fail(error);
  }
}

/** POST — add a comment to the work item's discussion */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/azure-boards/work-item/[id]">) {
  const { id } = await ctx.params;
  const board = getBoardConfig(req.nextUrl.searchParams.get("board"));
  const { text } = await req.json();

  if (!text?.trim()) return NextResponse.json({ error: "text is required" }, { status: 400 });

  try {
    return NextResponse.json(await addWorkItemComment(board.project, Number(id), text));
  } catch (error) {
    return fail(error);
  }
}
