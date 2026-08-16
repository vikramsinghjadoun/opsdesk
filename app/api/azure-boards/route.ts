import { NextRequest, NextResponse } from "next/server";
import {
  AzureApiError,
  getBoardWorkItems,
  isBoardsConfigured,
  listBoardColumns,
} from "@/lib/azure-devops";
import { AZURE_BOARDS, getBoardConfig } from "@/lib/azure-boards.config";
import { mockColumns, mockWorkItems } from "@/lib/mock-azure-boards";
import { AzureBoardScope, AzureBoardsError, AzureBoardsResponse } from "@/types/azure";

function mockResponse(boardId: string, scope: AzureBoardScope, error?: AzureBoardsError) {
  const board = getBoardConfig(boardId);
  const items = mockWorkItems[board.id] ?? [];
  return NextResponse.json<AzureBoardsResponse>({
    boards: AZURE_BOARDS,
    board,
    columns: mockColumns,
    workItems: scope === "mine" ? items.filter((w) => w.assignedTo?.initials === "VS") : items,
    mock: true,
    error,
  });
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const boardId = params.get("board");
  const scope: AzureBoardScope = params.get("scope") === "mine" ? "mine" : "all";
  const includeClosed = params.get("includeClosed") === "true";
  const board = getBoardConfig(boardId);

  if (!isBoardsConfigured()) {
    return mockResponse(board.id, scope, {
      status: 0,
      message: "Set AZURE_DEVOPS_ORG and AZURE_DEVOPS_PAT in .env.local to load live boards.",
    });
  }

  try {
    // A board with no team still works — it just has no Kanban columns to group by.
    const [workItems, columns] = await Promise.all([
      getBoardWorkItems(board, { scope, includeClosed }),
      board.team
        ? listBoardColumns(board.project, board.team).catch(() => [])
        : Promise.resolve<string[]>([]),
    ]);

    return NextResponse.json<AzureBoardsResponse>({
      boards: AZURE_BOARDS,
      board,
      columns,
      workItems,
    });
  } catch (error) {
    const status = error instanceof AzureApiError ? error.status : 500;
    console.error("Azure Boards error:", error);

    return mockResponse(board.id, scope, {
      status,
      missingScope: status === 401 || status === 403,
      message:
        status === 401 || status === 403
          ? "The Azure DevOps PAT is rejected for work item APIs. Regenerate it with the 'Work Items (Read & write)' scope."
          : status === 404
            ? `Project "${board.project}" or its area path was not found. Check lib/azure-boards.config.ts against /api/azure-boards/discover.`
            : `Azure DevOps request failed (${status}).`,
    });
  }
}
