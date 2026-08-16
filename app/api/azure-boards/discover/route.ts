import { NextRequest, NextResponse } from "next/server";
import {
  AzureApiError,
  isBoardsConfigured,
  listAreaPaths,
  listProjects,
  listTeams,
} from "@/lib/azure-devops";
import { AZURE_BOARDS } from "@/lib/azure-boards.config";

/**
 * Setup helper: lists what actually exists in the org so board configs in
 * `lib/azure-boards.config.ts` can be filled in with exact names.
 *
 *   GET /api/azure-boards/discover                  → projects + PAT scope check
 *   GET /api/azure-boards/discover?project=Wink%20Frontend → teams + area paths
 */
export async function GET(req: NextRequest) {
  if (!isBoardsConfigured()) {
    return NextResponse.json(
      { error: "Set AZURE_DEVOPS_ORG and AZURE_DEVOPS_PAT in .env.local first." },
      { status: 400 }
    );
  }

  const projectName = req.nextUrl.searchParams.get("project");

  try {
    if (!projectName) {
      const projects = await listProjects();
      // Work item APIs need a scope the project list doesn't, so probe separately.
      const probe = projects[0]
        ? await listAreaPaths(projects[0].name, 1).then(
            () => ({ workItemsScope: true as const, message: "" }),
            (e: unknown) => ({
              workItemsScope: false as const,
              message:
                e instanceof AzureApiError && (e.status === 401 || e.status === 403)
                  ? "PAT is missing the 'Work Items (Read & write)' scope — boards will fall back to demo data."
                  : String(e),
            })
          )
        : { workItemsScope: false as const, message: "No projects visible to this PAT." };

      return NextResponse.json({
        org: process.env.AZURE_DEVOPS_ORG,
        projects,
        configuredBoards: AZURE_BOARDS,
        ...probe,
      });
    }

    const [teams, areaPaths] = await Promise.all([
      listTeams(projectName),
      listAreaPaths(projectName),
    ]);

    return NextResponse.json({ project: projectName, teams, areaPaths });
  } catch (error) {
    const status = error instanceof AzureApiError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Discovery failed", status },
      { status }
    );
  }
}
